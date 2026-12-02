"""
Каркас извлечения профилей из архивных GFS-файлов (GRIB2).

Источник: NCEP GFS 0.25° Global Forecast Grids Historical Archive,
NSF NCAR GDEX d084001 (https://gdex.ucar.edu/datasets/d084001/).

ВО ВРЕМЯ ПОДГОТОВКИ ПРОЕКТА ФАЙЛЫ НЕДОСТУПНЫ:
  * rda.ucar.edu отвечал HTTP 503 и требовал регистрации;
  * THREDDS-хостинг RDA не отдавал действительный TLS-сертификат;
  * in-memory архив AWS (noaa-gfs-bdp-pds) за 2015 год пуст;
  * NOMADS хранит только ~10 последних суток.

Скрипт НЕ синтезирует данные. Если в data/gfs/ нет файлов, он честно сообщает
об этом и завершается. При наличии pygrib/eccodes он читает нужные поля из
GRIB2 и выгружает их в тот же формат, что build_dataset.py.

Запуск:
    python -X utf8 fetch_gfs.py
"""
import glob
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
GFS_DIR = os.path.join(HERE, "gfs")
OUT_DIR = os.path.abspath(os.path.join(HERE, "..", "src", "data"))

CHAPPANDA = {"lat": 63.80, "lon": 118.90}

# Анализ и прогнозные сроки 00/06/12/18 UTC за 9 июля 2015
CYCLES = [
    ("2015-07-09T00", 0), ("2015-07-09T03", 3), ("2015-07-09T06", 6),
    ("2015-07-09T09", 9), ("2015-07-09T12", 12), ("2015-07-09T15", 15),
    ("2015-07-09T18", 18),
]


def main():
    files = sorted(glob.glob(os.path.join(GFS_DIR, "*.grb2")))
    if not files:
        print("Файлов GRIB2 за 9 июля 2015 не найдено.")
        print("Источник требует доступ к https://rda.ucar.edu (учётная запись).")
        print("Данные GFS в проект НЕ подменяются реанализом или синтетикой.")
        print("Сайт использует реанализ NCEP II и прямо это указывает.")
        sys.exit(0)

    try:
        import pygrib  # noqa: F401
    except ImportError:
        print("Найденные файлы:", *files, sep="\n  ")
        print("Готовые файлы есть, но библиотека pygrib не установлена.")
        print("Установите: pip install eccodes pygrib, затем повторите запуск.")
        sys.exit(0)

    import pygrib
    import numpy as np

    out = []
    for path in files:
        grbs = pygrib.open(path)
        rec = {"file": os.path.basename(path), "fields": {}}
        for grb in grbs:
            name = grb.name
            if name not in ("Temperature", "Geopotential Height", "Relative humidity",
                            "U component of wind", "V component of wind", "Pressure reduced to MSL",
                            "Vertical velocity"):
                continue
            lat, lon = grb.latlons()
            j = int(np.argmin(np.abs(lat[:, 0] - CHAPPANDA["lat"])))
            i = int(np.argmin(np.abs(lon[0, :] - CHAPPANDA["lon"])))
            val = float(grb.values[j, i])
            key = f"{name}@{grb.level}"
            rec["fields"][key] = {
                "valid": str(grb.validDate),
                "level": grb.level,
                "value": round(val, 3),
                "grid": [round(float(lat[j, 0]), 2), round(float(lon[0, i]), 2)],
            }
        grbs.close()
        out.append(rec)

    os.makedirs(OUT_DIR, exist_ok=True)
    dst = os.path.join(OUT_DIR, "gfs_profiles.json")
    with open(dst, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    print("Записано:", dst)


if __name__ == "__main__":
    main()
