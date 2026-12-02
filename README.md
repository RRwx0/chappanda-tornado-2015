# Чаппандинский смерч — 9 июля 2015 года

**Опубликовано:** https://rrwx0.github.io/chappanda-tornado-2015/
**Репозиторий:** https://github.com/RRwx0/chappanda-tornado-2015


Цифровой архив и научное досье на смерч в селе Чаппанда (Нюрбинский район, Республика Саха
(Якутия)). Реакт-приложение (Vite + TypeScript + Tailwind), статический сайт.

## Запуск

Нужен Node.js 18+.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # сборка в dist/
npm run preview    # локальный просмотр собранного сайта
npm run typecheck  # проверка типов
```

Портативный Node в проект не входит; при необходимости скачайте node-v20.x-win-x64.zip с
https://nodejs.org/dist/latest-v20.x/ и распакуйте в любую папку, добавив её в `PATH`.

## Публикация

`base` в `vite.config.ts` равен `'./'`, навигация использует HashRouter, поэтому `dist/` работает
как обычная статика:

* **GitHub Pages** — запушить содержимое `dist/` в ветку `gh-pages`
  (`npm run build`, затем `git subtree push --prefix dist origin gh-pages`), включить Pages.
* **Vercel / Netlify** — Build command `npm run build`, output directory `dist`.
* **Любой веб-сервер** — положить содержимое `dist/` в корень; `index.html` открывается по любому
  пути, hash-маршруты переживают перезагрузку.

Подложки OSM/CARTO и Esri загружаются с внешних серверов; по умолчанию включена офлайн-схема,
поэтому карта отображается и без интернета.

## Реестр данных и честные ограничения

| Данные | Источник | Состояние |
|---|---|---|
| Радиозонды 24641, 24959, 24726, 31004, 8–10.07.2015 | University of Wyoming | скачаны, `data/sounding/*.csv` |
| Поля атмосферы, реанализ NCEP II | NOAA PSL | скачаны, `$env:TEMP/gigatool/nc` при сборке |
| GFS 0.25°, 2015 | NCAR RDA (d084001) | **недоступен**, сайт это указывает |
| Спутниковые снимки за 09.07.2015 | NOAA/NESDIS | **недоступны** |
| GRIB2 → JSON | `data/build_dataset.py`, `data/thermo.py` | воспроизводимо |

GFS не подменяется: везде, где стоят модельные поля, явно написано «реанализ NCEP II».

## Пересборка данных

1. Скачать NetCDF-файлы NCEP II за 2015 год:

```powershell
$base = 'https://downloads.psl.noaa.gov/Datasets/ncep.reanalysis2/'
$dst  = "$env:TEMP\gigatool\nc"; New-Item -ItemType Directory -Force $dst
foreach ($f in 'hgt.2015.nc','uwnd.2015.nc','vwnd.2015.nc','air.2015.nc','rhum.2015.nc','omega.2015.nc') {
  curl.exe -s -o "$dst\$f" "$base$f"
}
foreach ($f in 'mslp.2015.nc','pres.sfc.2015.nc','pr_wtr.eatm.2015.nc') {
  curl.exe -s -o "$dst\$($f -replace '/','_')" "$base$f"
}
$g = 'https://downloads.psl.noaa.gov/Datasets/ncep.reanalysis2/gaussian_grid/'
foreach ($f in 'air.2m.gauss.2015.nc','uwnd.10m.gauss.2015.nc','vwnd.10m.gauss.2015.nc','prate.sfc.gauss.2015.nc') {
  curl.exe -s -o "$dst\$f" "$g$f"
}
```

2. Пересобрать JSON:

```powershell
cd data
$env:NC = "$env:TEMP\gigatool\nc"
python -X utf8 build_dataset.py
```

Скрипт пишет `src/data/*.json`. Данные зондов лежат в `data/sounding/`, их можно докачать
запросом:

```
https://weather.uwyo.edu/wsgi/sounding?datetime=2015-07-09%2012:00:00&id=24641&src=UNKNOWN&type=TEXT:CSV
```

3. Если когда-нибудь откроется RDA, файлы GFS кладутся в `data/gfs/`, а `fetch_gfs.py`
   (см. ниже) извлечёт из них профили по той же схеме. Парсер GRIB2 в окружении проекта
   отсутствует (библиотеки pygrib/eccodes не установлены), поэтому скрипт оставлен как каркас с
   проверкой наличия файлов, без подделки данных.

## Структура

```
src/
  components/   SkewT, FieldMap, EventMap, SoundingViewer, charts, ui
  pages/        Home, Chronology, Media, Impacts, Data, Aerology,
                Radiosondes, Synoptic, Satellite, MapPage, Research, Sources
  lib/          types, sources (реестр), timeline, media, soundingConfig
  data/         soundings.json, reanalysis_*.json (сгенерированы скриптами)
data/           скрипты обработки, исходные CSV зондов, thermo.py
```

## Методика расчётов

* Точка росы и LCL — Bolton (1980); CAPE/CIN — интегрирование виртуальной температуры на уровнях
  зонда; псевдоадиабата — интегрирование шагом 5–10 гПа.
* Сдвиги — разности векторов на 10 м / 1 км / 3 км / 6 км над станцией; SRH — дискретная форма
  Дэвиса–Джонса; штормовой вектор — Bunkers et al. (2000).
* K, Total Totals — стандартные формулы по интерполированным значениям 850/700/500 гПа.
* Все ограничения описаны на страницах «Аэрология» и «Исследование».

## Что в проекте сознательно отсутствует

* Фотографии смерча «из Нюрбы» — в открытых источниках файлов нет; вместо них пустая галерея с
  объяснением.
* Спутниковые снимки за 9 июля 2015 — не получены.
* Траектория воронки — в источниках нет ни начала, ни конца пути.
* Оценка по шкале EF — без данных о конструкции повреждённых зданий невозможна.
