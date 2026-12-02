"""Термодинамика атмосферы: Bolton (1980), псевдоадиабата, CAPE/CIN, параметры годографа.

Все функции работают с массивами numpy. Значения не задаются константами:
на вход подаются реальные профили (давление, температура, точка росы, ветер).
"""
import math

import numpy as np

RD = 287.05
RV = 461.5
CP = 1004.0
CPV = 1875.0
LV0 = 2.501e6
G = 9.80665
EPS = RD / RV
KAPPA = RD / CP


def esat(t_k):
    """Давление насыщенного пара над водой, Bolton (1980), Па."""
    tc = t_k - 273.15
    return 611.2 * np.exp(17.67 * tc / (tc + 243.5))


def esat_ice(t_k):
    tc = t_k - 273.15
    return 611.2 * np.exp(22.46 * tc / (tc + 272.62))


def dewpoint(e_pa):
    e = np.maximum(e_pa, 1.0) / 100.0  # гПа
    ln = np.log(np.maximum(e, 1e-3) / 6.112)
    return 243.5 * ln / (17.67 - ln) + 273.15


def mixing_ratio(p_pa, td_k):
    e = esat(td_k)
    return EPS * e / np.maximum(p_pa - e, 1e-3)


def theta(t_k, p_pa):
    return t_k * (100000.0 / p_pa) ** KAPPA


def theta_e(t_k, p_pa, td_k):
    """Эквивалентная потенциальная температура Bolton (1980), ур. 38."""
    r = mixing_ratio(p_pa, td_k)
    tl = 1.0 / (1.0 / (td_k - 56.0) + np.log(np.maximum(t_k, 1.0) / td_k) / 800.0) + 56.0
    return t_k * (1000.0 * 100.0 / p_pa) ** KAPPA * np.exp(2.675e-3 * r * 1000.0 / np.maximum(tl, 1.0))


def lcl_pressure(t_k, td_k, p_pa):
    """Давление уровня конденсации (Bolton 1980, ур. 15/21)."""
    e = esat(td_k)
    tl = 1.0 / (1.0 / (td_k - 56.0) + np.log(np.maximum(t_k, 1.0) / td_k) / 800.0) + 56.0
    p_lcl = p_pa * (tl / theta(t_k, p_pa)) ** (1.0 / KAPPA)
    return float(p_lcl)


def moist_lapse(t_k, p_pa):
    """Адиабатический градиент температуры, К/м (Bolton 1980, ур. 43)."""
    tc = t_k - 273.15
    r = mixing_ratio(p_pa, t_k)
    num = 1.0 + (LV0 * r) / (RD * t_k)
    den = 1.0 + (LV0 * LV0 * r) / (CP * RV * t_k * t_k)
    return (G / CP) * num / den


def parcel_curve(p_sfc, t_sfc, td_sfc, p_levels):
    """Температура частицы (К) на заданных давлениях, Па."""
    p_levels = np.asarray(p_levels, dtype=float)
    p_sfc = float(p_sfc)
    t_sfc = float(t_sfc)
    td_sfc = float(td_sfc)
    th = float(theta(t_sfc, p_sfc))
    p_lcl = lcl_pressure(t_sfc, td_sfc, p_sfc)
    out = np.empty_like(p_levels)
    # dry adiabat
    mask_dry = p_levels >= p_lcl
    out[mask_dry] = th * (p_levels[mask_dry] / 100000.0) ** KAPPA
    # moist adiabat — интегрирование вниз по давлению от LCL
    moist_idx = np.where(p_levels < p_lcl)[0]
    if len(moist_idx):
        t_cur = th * (p_lcl / 100000.0) ** KAPPA
        p_cur = p_lcl
        for i in moist_idx:
            p_target = p_levels[i]
            steps = max(1, int(abs(p_cur - p_target) / 1000.0) + 1)
            dp = (p_target - p_cur) / steps
            for _ in range(steps):
                # гидростатический шаг по z
                z_scale = RD * t_cur / (G * p_cur)
                dz = -z_scale * dp
                t_cur = t_cur - moist_lapse(t_cur, p_cur) * dz
                p_cur += dp
            out[i] = t_cur
    return out, p_lcl


def virtual_temp(t_k, p_pa, td_k):
    r = mixing_ratio(p_pa, td_k)
    return t_k * (1.0 + 0.61 * r)


def cape_cin(p, t, td, p_parcel_src=None):
    """Интегрирование CAPE/CIN в виртуальных температурах.

    p, t, td — СИ (Па, К) по модели; парцелла стартует с нижнего уровня
    или с указанного (p, T, Td).
    """
    p = np.asarray(p, float)
    t = np.asarray(t, float)
    td = np.asarray(td, float)
    order = np.argsort(-p)
    p, t, td = p[order], t[order], td[order]
    if p_parcel_src is None:
        p0, t0, td0 = float(p[0]), float(t[0]), float(td[0])
    else:
        p0, t0, td0 = p_parcel_src
    tpar, p_lcl = parcel_curve(p0, t0, td0, p)
    tv_env = virtual_temp(t, p, td)
    tv_par = virtual_temp(tpar, p, tpar)  # парцелла насыщена выше LCL
    cape = 0.0
    cin = 0.0
    lfc = None
    el = None
    in_cloud = False
    for i in range(len(p) - 1):
        p1, p2 = p[i], p[i + 1]
        if p1 > p0 + 1e-6:
            continue
        tvp = 0.5 * (tv_par[i] + tv_par[i + 1])
        tve = 0.5 * (tv_env[i] + tv_env[i + 1])
        dz = RD * tve / G * math.log(p1 / p2)
        buoy = G * (tvp - tve) / tve
        if not in_cloud:
            if p1 <= p_lcl:
                in_cloud = True
                if tvp > tve and lfc is None:
                    lfc = p1
            else:
                if buoy < 0:
                    cin += buoy * dz
                continue
        if tvp > tve:
            if lfc is None:
                lfc = p1
            cape += buoy * dz
            el = p2 if el is None else el
        else:
            if el is not None and buoy < -0.3:
                break
            if buoy < 0:
                cin += buoy * dz
    return cape, cin, (None if lfc is None else float(lfc)), (None if el is None else float(el)), p_lcl, tpar


def height_of(p_pa, z_m, target_p):
    """Интерполяция высоты по давлению (логарифмическая)."""
    p = np.asarray(p_pa, float)
    z = np.asarray(z_m, float)
    order = np.argsort(p)
    return float(np.interp(math.log(target_p), np.log(p[order]), z[order]))


def wind_at(p_pa, z_m, u, v, target_z):
    zg = np.asarray(z_m, float)
    order = np.argsort(zg)
    uu = float(np.interp(target_z, zg[order], np.asarray(u, float)[order]))
    vv = float(np.interp(target_z, zg[order], np.asarray(v, float)[order]))
    return uu, vv


def mean_wind(z_m, u, v, z0, z1):
    zg = np.asarray(z_m, float)
    sel = (zg >= z0) & (zg <= z1)
    if not sel.any():
        return 0.0, 0.0
    return float(np.nanmean(np.asarray(u, float)[sel])), float(np.nanmean(np.asarray(v, float)[sel]))


def srh(p, z, u, v, u_storm, v_storm, ztop):
    """Шторм-относительная спиральность по дискретным слоям."""
    p = np.asarray(p, float); z = np.asarray(z, float)
    u = np.asarray(u, float); v = np.asarray(v, float)
    total = 0.0
    for i in range(len(z) - 1):
        if z[i] > ztop:
            break
        ru = u_storm - u[i]
        rv = v_storm - v[i]
        total += ru * (v[i + 1] - v[i]) - rv * (u[i + 1] - u[i])
    return total


def showalter(p, t, td):
    """Показатель Шауолтера (упрощённый, 850 → 500 гПа)."""
    p = np.asarray(p, float)
    if p.max() < 85000:
        return None
    t850 = float(np.interp(math.log(85000), np.log(p[::-1]), np.asarray(t, float)[::-1]))
    td850 = float(np.interp(math.log(85000), np.log(p[::-1]), np.asarray(td, float)[::-1]))
    t500 = float(np.interp(math.log(50000), np.log(p[::-1]), np.asarray(t, float)[::-1]))
    tp, _ = parcel_curve(85000.0, t850, td850, np.array([50000.0]))
    return round(t500 - tp[0], 1), round(t500 - 273.15, 1), round(t850 - 273.15, 1)
