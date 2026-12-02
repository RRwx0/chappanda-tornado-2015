"""
Сборка данных сайта «Чаппандинский смерч».

Источники:
  * Радиозондирования — University of Wyoming, архив радиозондирований
    https://weather.uwyo.edu/upperair/sounding.shtml
  * Поля атмосферы — NOAA PSL, NCEP Reanalysis II (6-часовые поля)
    https://psl.noaa.gov/data/gridded/data.ncep.reanalysis2.html

АРХИВ GFS 0.25° за 2015 год (GDEX d084001 / RDA) в момент подготовки
проекта был недоступен: RDA отвечает HTTP 503 и требует регистрации,
хостинг THREDDS не отдаёт сертификат, NOMADS хранит только ~10 суток.
Поэтому модельные поля здесь — реанализ NCEP II, а не GFS; это явно
обозначено на сайте. Скрипт готов принимать GFS-файлы, если доступ
к архиву появится (см. fetch_gfs.py).

Запуск:
    $env:NC="<папка с NetCDF>"
    python -X utf8 build_dataset.py
"""
import csv
import datetime as dt
import json
import math
import os

import numpy as np
import netCDF4 as nc

import thermo

HERE = os.path.dirname(os.path.abspath(__file__))
NCDIR = os.environ.get("NC", os.path.join(HERE, "reanalysis"))
SOUND_DIR = os.path.join(HERE, "sounding")
OUT_DIR = os.path.abspath(os.path.join(HERE, "..", "src", "data"))
os.makedirs(OUT_DIR, exist_ok=True)

CHAPPANDA = {"lat": 63.80, "lon": 118.90}

STATIONS = {
    "24641": {"name": "Витим", "lat": 63.76, "lon": 121.61},
    "24959": {"name": "Якутск", "lat": 62.01, "lon": 129.71},
    "24726": {"name": "Мирный", "lat": 62.53, "lon": 113.86},
    "31004": {"name": "Томмот", "lat": 58.61, "lon": 125.36},
}

SOUND_TIMES = [
    "2015-07-08T00", "2015-07-08T12",
    "2015-07-09T00", "2015-07-09T12",
    "2015-07-10T00", "2015-07-10T12",
]

REANAL_TIMES = [
    "2015-07-08T00", "2015-07-08T06", "2015-07-08T12", "2015-07-08T18",
    "2015-07-09T00", "2015-07-09T06", "2015-07-09T12", "2015-07-09T18",
    "2015-07-10T00",
]

LEVELS_STD = [1000, 925, 850, 700, 600, 500, 400, 300, 250, 200, 150, 100]


def haversine(a, b):
    R = 6371.0
    la1, lo1, la2, lo2 = map(math.radians, [a["lat"], a["lon"], b["lat"], b["lon"]])
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 2 * R * math.asin(math.sqrt(h))


def stamp_to_dt(s):
    return dt.datetime.strptime(s, "%Y-%m-%dT%H")


def time_index(ds, target):
    times = nc.num2date(ds.variables["time"][:], ds.variables["time"].units,
                        only_use_cftime_datetimes=False)
    for i, t in enumerate(times):
        if (t.year, t.month, t.day, t.hour) == (target.year, target.month, target.day, target.hour):
            return i
    return None


def grid_idx(ds, lat, lon):
    lats = np.asarray(ds.variables["lat"][:])
    lons = np.asarray(ds.variables["lon"][:])
    return int(np.argmin(np.abs(lats - lat))), int(np.argmin(np.abs(lons - lon)))


# ----------------------------- зонды -----------------------------

def read_sounding(path):
    rows = []
    with open(path, encoding="utf-8-sig") as fh:
        for r in csv.DictReader(fh):
            def f(key):
                v = (r.get(key) or "").strip()
                try:
                    return float(v)
                except ValueError:
                    return None
            p = f("pressure_hPa")
            if p is None or p <= 0:
                continue
            rows.append({
                "p": p, "z": f("geopotential height_m"), "t": f("temperature_C"),
                "td": f("dew point temperature_C"), "rh": f("relative humidity_%"),
                "dir": f("wind direction_degree"), "spd": f("wind speed_m/s"),
            })
    # гидростатический досчёт высот
    for i in range(1, len(rows)):
        if rows[i]["z"] is None and rows[i - 1]["z"] is not None:
            t1, t2 = rows[i - 1]["t"], rows[i]["t"]
            if t1 is not None and t2 is not None:
                tm = (t1 + t2) / 2 + 273.15
                rows[i]["z"] = rows[i - 1]["z"] + 287.05 * tm / 9.80665 * math.log(rows[i - 1]["p"] / rows[i]["p"])
    for r in rows:
        if r["dir"] is None or r["spd"] is None:
            r["u"] = r["v"] = None
        else:
            rad = math.radians(r["dir"])
            r["u"] = round(-r["spd"] * math.sin(rad), 1)
            r["v"] = round(-r["spd"] * math.cos(rad), 1)
    return rows


def profile_arrays(rows):
    p, z, t, td, u, v = [], [], [], [], [], []
    for r in rows:
        if r["t"] is None or r["z"] is None:
            continue
        p.append(r["p"] * 100.0)
        z.append(r["z"])
        t.append(r["t"] + 273.15)
        td.append((r["td"] if r["td"] is not None else r["t"]) + 273.15)
        u.append(0.0 if r["u"] is None else r["u"])
        v.append(0.0 if r["v"] is None else r["v"])
    return map(np.array, (p, z, t, td, u, v))


def compute_indices(p, z, t, td, u, v):
    z0 = z[0]
    # mixed layer 100 гПа
    sel_ml = p >= p[0] - 10000.0
    pml = float(np.mean(p[sel_ml]))
    tml = float(np.mean(t[sel_ml]))
    tdml = float(np.mean(td[sel_ml]))

    sb = thermo.cape_cin(p, t, td, (p[0], t[0], td[0]))
    ml = thermo.cape_cin(p, t, td, (pml, tml, tdml))

    best = None
    for i in range(len(p)):
        if p[i] < p[0] - 30000.0:
            break
        r = thermo.cape_cin(p, t, td, (float(p[i]), float(t[i]), float(td[i])))
        if best is None or r[0] > best[0]:
            best = (r[0], r[1], r[2], r[3], r[4], float(p[i]), float(t[i]), float(td[i]))

    sh = thermo.showalter(p, t, td)

    def t_at(pp):
        return float(np.interp(math.log(pp), np.log(p[::-1]), t[::-1]))

    def td_at(pp):
        return float(np.interp(math.log(pp), np.log(p[::-1]), td[::-1]))

    t850, td850 = t_at(85000.0) - 273.15, td_at(85000.0) - 273.15
    t700, td700 = t_at(70000.0) - 273.15, td_at(70000.0) - 273.15
    t500 = t_at(50000.0) - 273.15
    k_index = (t850 - t500) + td850 - (t700 - td700)
    total_totals = (t850 - t500) + td850 - t500

    tpar500, _ = thermo.parcel_curve(pml, tml, tdml, np.array([50000.0]))
    li = t500 + 273.15 - tpar500[0]

    zr = z - z0
    us, vs = thermo.wind_at(p, zr, u, v, 10.0)
    u1, v1 = thermo.wind_at(p, zr, u, v, 1000.0)
    u3, v3 = thermo.wind_at(p, zr, u, v, 3000.0)
    u6, v6 = thermo.wind_at(p, zr, u, v, 6000.0)
    mu6, mv6 = thermo.mean_wind(zr, u, v, 0.0, 6000.0)
    mu5, mv5 = thermo.mean_wind(zr, u, v, 0.0, 5000.0)
    us_dev = mu6 + 7.5 * (mu6 - mu5)
    vs_dev = mv6 + 7.5 * (mv6 - mv5)

    srh01 = thermo.srh(p, zr, u, v, us_dev, vs_dev, 1000.0)
    order = np.argsort(z)
    zs, ts = z[order], t[order]

    def z_of(temp_c):
        for i in range(1, len(zs)):
            if zs[i - 1] == zs[i]:
                continue
            if ts[i - 1] >= temp_c >= ts[i]:
                f = (ts[i - 1] - temp_c) / (ts[i - 1] - ts[i])
                return float(zs[i - 1] + f * (zs[i] - zs[i - 1]))
        return None

    result = {
        "sbcape": round(sb[0]), "sbcin": round(sb[1]),
        "mlcape": round(ml[0]), "mlcin": round(ml[1]),
        "mucape": round(best[0]), "mucin": round(best[1]),
        "mu_start_p": best[5], "mu_start_t": round(best[6] - 273.15, 1), "mu_start_td": round(best[7] - 273.15, 1),
        "lcl_p": round(ml[4] / 100.0, 1), "lfc_p": None if ml[2] is None else round(ml[2] / 100.0, 1),
        "el_p": None if ml[3] is None else round(ml[3] / 100.0, 1),
        "lcl_z": round(thermo.height_of(p, z, ml[4]) - z0) if ml[4] <= p[0] else None,
        "lfc_z": None if ml[2] is None else round(thermo.height_of(p, z, ml[2]) - z0),
        "el_z": None if ml[3] is None else round(thermo.height_of(p, z, ml[3]) - z0),
        "li": round(li, 1),
        "k_index": round(k_index, 1),
        "total_totals": round(total_totals, 1),
        "showalter": None if sh is None else sh[0],
        "shear_0_1": round(math.hypot(u1 - us, v1 - vs), 1),
        "shear_0_3": round(math.hypot(u3 - us, v3 - vs), 1),
        "shear_0_6": round(math.hypot(u6 - us, v6 - vs), 1),
        "srh_0_1": round(srh01),
        "srh_0_3": round(thermo.srh(p, zr, u, v, us_dev, vs_dev, 3000.0)),
        "mean_wind_0_6": round(math.hypot(mu6, mv6), 1),
        "storm_u": round(float(us_dev), 1), "storm_v": round(float(vs_dev), 1),
        "z_0c": None if z_of(273.15) is None else round(z_of(273.15)),
        "z_m20c": None if z_of(253.15) is None else round(z_of(253.15)),
        "sfc_p": round(p[0] / 100.0, 1),
        "sfc_t": round(t[0] - 273.15, 1),
        "sfc_td": round(td[0] - 273.15, 1),
    }
    # кривые частицы для Skew-T
    curves = {}
    for tag, src in (("ml", (pml, tml, tdml)), ("mu", (best[5], best[6], best[7]))):
        tp, plcl = thermo.parcel_curve(src[0], src[1], src[2], p)
        curves[tag] = {
            "p": [round(x / 100.0, 1) for x in p.tolist()],
            "t": [round(x - 273.15, 2) for x in tp.tolist()],
            "lcl_p": round(plcl / 100.0, 1),
        }
    result["parcels"] = curves
    return result


def sounding_block():
    out = []
    for st, meta in STATIONS.items():
        for stamp in SOUND_TIMES:
            fn = stamp.replace("T", "_") + "_00_00_" + st + ".csv"
            path = os.path.join(SOUND_DIR, fn)
            if not os.path.exists(path):
                continue
            rows = read_sounding(path)
            p, z, t, td, u, v = profile_arrays(rows)
            if len(p) < 5:
                continue
            idx = compute_indices(p, z, t, td, u, v)
            out.append({
                "station": st, "station_name": meta["name"],
                "lat": meta["lat"], "lon": meta["lon"],
                "time_utc": stamp,
                "valid_utc": rows[0].get("valid", stamp),
                "distance_km": round(haversine(meta, CHAPPANDA)),
                "profiles": idx["parcels"],
                "indices": {k: v for k, v in idx.items() if k != "parcels"},
                "levels": [{
                    "p": r["p"], "z": round(r["z"]) if r["z"] is not None else None,
                    "t": r["t"], "td": r["td"], "rh": r["rh"],
                    "dir": r["dir"], "spd": r["spd"], "u": r["u"], "v": r["v"],
                } for r in rows],
            })
    return out


# ----------------------------- реанализ -----------------------------

def open_all():
    names = {
        "air": "air.2015.nc", "hgt": "hgt.2015.nc", "rhum": "rhum.2015.nc",
        "omega": "omega.2015.nc", "uwnd": "uwnd.2015.nc", "vwnd": "vwnd.2015.nc",
        "mslp": "surface_mslp.2015.nc", "prwtr": "surface_pr_wtr.eatm.2015.nc",
        "t2m": "air.2m.gauss.2015.nc", "u10": "uwnd.10m.gauss.2015.nc",
        "v10": "vwnd.10m.gauss.2015.nc", "prate": "prate.sfc.gauss.2015.nc",
        "pres": "pres.sfc.gauss.2015.nc",
    }
    return {k: nc.Dataset(os.path.join(NCDIR, f)) for k, f in names.items()
            if os.path.exists(os.path.join(NCDIR, f))}


def profile_block(ds):
    levels = [float(x) for x in ds["air"].variables["level"][:]]
    j, i = grid_idx(ds["air"], CHAPPANDA["lat"], CHAPPANDA["lon"])
    out = []
    for stamp in REANAL_TIMES:
        target = stamp_to_dt(stamp)
        rec = {
            "time_utc": stamp,
            "grid": [float(ds["air"].variables["lat"][j]), float(ds["air"].variables["lon"][i])],
            "levels": [],
        }
        idx = {k: time_index(ds[k], target) for k in ("air", "hgt", "rhum", "omega", "uwnd", "vwnd")}
        for li, lev in enumerate(levels):
            t = float(ds["air"].variables["air"][idx["air"], li, j, i]) - 273.15
            rh = float(ds["rhum"].variables["rhum"][idx["rhum"], li, j, i])
            rec["levels"].append({
                "p": lev, "t": round(t, 1),
                "td": round(float(thermo.dewpoint(thermo.esat(t + 273.15) * rh / 100.0)) - 273.15, 1),
                "rh": round(rh), "z": float(ds["hgt"].variables["hgt"][idx["hgt"], li, j, i]),
                "omega": round(float(ds["omega"].variables["omega"][idx["omega"], li, j, i]) * 100, 1),
                "u": round(float(ds["uwnd"].variables["uwnd"][idx["uwnd"], li, j, i]), 1),
                "v": round(float(ds["vwnd"].variables["vwnd"][idx["vwnd"], li, j, i]), 1),
            })
        out.append(rec)
    return out


def surface_block(ds):
    out = []
    for stamp in REANAL_TIMES:
        target = stamp_to_dt(stamp)
        row = {"time_utc": stamp}
        for key, var, conv in (
            ("mslp", "mslp", lambda x: x / 100.0),
            ("prwtr", "pr_wtr", lambda x: x),
            ("t2m", "air", lambda x: x - 273.15),
            ("u10", "uwnd", lambda x: x),
            ("v10", "vwnd", lambda x: x),
            ("prate", "prate", lambda x: x * 86400.0),
            ("pres", "pres", lambda x: x / 100.0),
        ):
            if key not in ds:
                continue
            d = ds[key]
            j, i = grid_idx(d, CHAPPANDA["lat"], CHAPPANDA["lon"])
            t = time_index(d, target)
            if t is None:
                continue
            a = d.variables[var]
            raw = a[t, 0, j, i] if a.ndim == 4 else a[t, j, i]
            val = conv(float(raw))
            if not math.isnan(val):
                row[key] = round(val, 2)
        if "u10" in row:
            row["spd10"] = round(math.hypot(row["u10"], row["v10"]), 1)
            row["dir10"] = round((math.degrees(math.atan2(-row["u10"], -row["v10"])) + 360) % 360)
        out.append(row)
    return out


MAP_SPECS = [
    ("mslp", "mslp", "Давление, приведённое к уровню моря", "гПа", 0.01, None),
    ("t2m", "t2m", "Температура на 2 м", "°C", 1.0, None),
    ("z850", "hgt", "Геопотенциал 850 гПа", "гп. м", 1.0, 850),
    ("t850", "air", "Температура 850 гПа", "°C", -273.15, 850),
    ("z500", "hgt", "Геопотенциал 500 гПа", "гп. м", 1.0, 500),
    ("z300", "hgt", "Геопотенциал 300 гПа", "гп. м", 1.0, 300),
    ("rh700", "rhum", "Относительная влажность 700 гПа", "%", 1.0, 700),
    ("omega500", "omega", "Вертикальная скорость 500 гПа", "Па/с", 0.0, 500),
]

WIND_LEVELS = {"wind850": 850, "wind500": 500, "wind300": 300}


def region_subset(d, lat_min, lat_max, lon_min, lon_max):
    lats = np.asarray(d.variables["lat"][:])
    lons = np.asarray(d.variables["lon"][:])
    j = np.where((lats >= lat_min) & (lats <= lat_max))[0]
    i = np.where((lons >= lon_min) & (lons <= lon_max))[0]
    return lats[j], lons[i], j, i


GEOM_N = 21


def clean(a):
    """Билинейное пересемплирование поля в сетку 21x21.

    Исходные данные 2,5° не теряются: сетка остаётся производной от реальных узлов,
    это интерполяция для отображения, а не новые наблюдения.
    """
    a = np.asarray(a, float)
    if a.ndim != 2 or a.shape == (GEOM_N, GEOM_N):
        return [[None if math.isnan(v) else round(float(v), 2) for v in row] for row in a]
    ny, nx = a.shape
    yi = np.linspace(0, ny - 1, GEOM_N)
    xi = np.linspace(0, nx - 1, GEOM_N)
    out = np.empty((GEOM_N, GEOM_N), float)
    for i, fy in enumerate(yi):
        y0 = int(np.floor(fy))
        y1 = min(y0 + 1, ny - 1)
        ty = fy - y0
        for j, fx in enumerate(xi):
            x0 = int(np.floor(fx))
            x1 = min(x0 + 1, nx - 1)
            tx = fx - x0
            out[i, j] = (
                (1 - ty) * (1 - tx) * a[y0, x0]
                + (1 - ty) * tx * a[y0, x1]
                + ty * (1 - tx) * a[y1, x0]
                + ty * tx * a[y1, x1]
            )
    return [[None if math.isnan(v) else round(float(v), 2) for v in row] for row in out]


def maps_block(ds):
    out = []
    for stamp in REANAL_TIMES:
        target = stamp_to_dt(stamp)
        entry = {"time_utc": stamp, "fields": {}}
        for key, src, title, unit, conv, lev in MAP_SPECS:
            if src not in ds:
                continue
            d = ds[src]
            lats, lons, j, i = region_subset(d, 50, 75, 95, 145)
            t = time_index(d, target)
            var = d.variables[src if src != "t2m" else "air"]
            if lev is None:
                arr = var[t]
                if arr.ndim == 3:
                    arr = arr[0]
                arr = arr[j[0]:j[-1] + 1, i[0]:i[-1] + 1]
            else:
                li = list(var.dimensions).index("level")
                sl = [t] * (var.ndim)
                sl[li] = list(d.variables["level"][:]).index(float(lev))
                base = [slice(None)] * var.ndim
                base[0] = t
                base[li] = list(d.variables["level"][:]).index(float(lev))
                base[-2] = slice(j[0], j[-1] + 1)
                base[-1] = slice(i[0], i[-1] + 1)
                arr = var[tuple(base)]
            entry["lat"] = [round(float(v), 2) for v in np.linspace(float(lats[0]), float(lats[-1]), GEOM_N)]
            entry["lon"] = [round(float(v), 2) for v in np.linspace(float(lons[0]), float(lons[-1]), GEOM_N)]
            vals = np.asarray(arr, float)
            if key in ("mslp", "t850", "t2m"):
                vals = vals + conv
            if key == "mslp":
                vals = vals / 100.0
            entry["fields"][key] = {
                "title": title, "unit": unit,
                "data": clean(vals),
            }
        for key, lev in WIND_LEVELS.items():
            du, dv = ds["uwnd"], ds["vwnd"]
            lats, lons, j, i = region_subset(du, 50, 75, 95, 145)
            li = list(du.variables["level"][:]).index(float(lev))
            tu, tv = time_index(du, target), time_index(dv, target)
            uu = np.asarray(du.variables["uwnd"][tu, li, j[0]:j[-1] + 1, i[0]:i[-1] + 1], float)
            vv = np.asarray(dv.variables["vwnd"][tv, li, j[0]:j[-1] + 1, i[0]:i[-1] + 1], float)
            entry["fields"][key] = {
                "title": f"Ветер {lev} гПа", "unit": "м/с",
                "u": clean(uu), "v": clean(vv),
            }
        out.append(entry)
    return out


def circulation_block(ds):
    R = 6371000.0
    out = []
    for stamp in REANAL_TIMES:
        target = stamp_to_dt(stamp)
        entry = {"time_utc": stamp, "levels": {}}
        for lev in (500, 300):
            du, dv = ds["uwnd"], ds["vwnd"]
            lats, lons, j, i = region_subset(du, 50, 75, 95, 145)
            li = list(du.variables["level"][:]).index(float(lev))
            tu, tv = time_index(du, target), time_index(dv, target)
            uu = np.asarray(du.variables["uwnd"][tu, li, j[0]:j[-1] + 1, i[0]:i[-1] + 1], float)
            vv = np.asarray(dv.variables["vwnd"][tv, li, j[0]:j[-1] + 1, i[0]:i[-1] + 1], float)
            la = lats
            lo = lons
            dlat = math.radians(float(la[1] - la[0]))
            dlon = math.radians(float(lo[1] - lo[0]))
            coslat = np.cos(np.radians(la))[:, None]
            vort = (np.gradient(vv, axis=1) / (dlon * R * coslat) - np.gradient(uu, axis=0) / (dlat * R)) * 1e5
            div = (np.gradient(uu, axis=1) / (dlon * R * coslat) + np.gradient(vv, axis=0) / (dlat * R)) * 1e5
            entry["levels"][str(lev)] = {
                "lat": [round(float(x), 2) for x in la],
                "lon": [round(float(x), 2) for x in lo],
                "vorticity": [[round(float(v), 1) for v in r] for r in vort.tolist()],
                "divergence": [[round(float(v), 1) for v in r] for r in div.tolist()],
            }
        out.append(entry)
    return out


def main():
    ds = open_all()
    snd = sounding_block()
    prof = profile_block(ds)
    surf = surface_block(ds)
    maps = maps_block(ds)
    circ = circulation_block(ds)

    def dump(name, obj):
        with open(os.path.join(OUT_DIR, name), "w", encoding="utf-8") as f:
            json.dump(obj, f, ensure_ascii=False, separators=(",", ":"))
        print(name, os.path.getsize(os.path.join(OUT_DIR, name)) // 1024, "КБ")

    dump("soundings.json", snd)
    dump("reanalysis_profile.json", {"point": CHAPPANDA, "profiles": prof})
    dump("reanalysis_surface.json", surf)
    dump("reanalysis_maps.json", maps)
    dump("reanalysis_circulation.json", circ)


if __name__ == "__main__":
    main()
