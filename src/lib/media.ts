/** Атрибуция материалов. Ни одна фотография не приписывается событию без доказательств. */

export interface PhotoCard {
  id: string
  title: string
  image?: string
  source: string
  sourceUrl: string
  author?: string
  publishedAt?: string
  shotDate?: string
  place?: string
  distanceKm?: string
  description: string
  confidence: 'подтверждено' | 'вероятно' | 'не подтверждено'
  extra?: string
}

export const photos: PhotoCard[] = [
  {
    id: 'ph-video-thumb',
    title: 'Кадр из видеозаписи yakutsk.ru (срыв крыши детского сада)',
    image: './img/video-yakutskru.jpg',
    source: 'YouTube, канал yakutsk.ru / встроено в SakhaPress',
    sourceUrl: 'https://www.youtube.com/watch?v=OwTomHhBl6I',
    publishedAt: 'июль 2015 (дата публикации не уточнена)',
    shotDate: '2015-07-09',
    place: 'с. Чаппанда, Нюрбинский улус',
    distanceKm: '0 (внутри села)',
    description:
      'Превью видео «Смерч в Нюрбинском районе сняли на видео». Это стоп-кадр, а не самостоятельная фотография; материалы видеосервиса размещены как встраиваемое превью с указанием владельца.',
    confidence: 'вероятно',
    extra:
      'Автор съёмки не указан на канале. Связь кадра именно с Чаппадой установлена по тексту публикации SakhaPress и описанию канала; геолокация в метаданных недоступна.',
  },
]

export interface VideoCard {
  id: string
  title: string
  embedUrl?: string
  url: string
  source: string
  publishedAt?: string
  shotTime?: string
  duration?: string
  description: string
  confidence: 'подтверждено' | 'вероятно' | 'не подтверждено'
  author?: string
  note?: string
}

export const videos: VideoCard[] = [
  {
    id: 'vid-owtom',
    title: 'Смерч в Нюрбинском районе сняли на видео',
    embedUrl: 'https://www.youtube.com/embed/OwTomHhBl6I',
    url: 'https://www.youtube.com/watch?v=OwTomHhBl6I',
    source: 'YouTube — канал yakutsk.ru',
    publishedAt: 'июль 2015',
    shotTime: '9 июля 2015, примерно 15:00 местного времени (UTC+9)',
    duration: 'не установлена',
    description:
      'Мобильная съёмка из Чаппанды: смерч срывает крышу детского сада и бросает её на землю. По тексту SakhaPress съёмка велась непосредственно в эпицентре, сопровождалась сильным дождём, молниями и градом.',
    confidence: 'вероятно',
    author: 'не установлен',
    note:
      'Оригинал-источник, на который ссылается SakhaPress и перепост ВКонтакте. Проверка через oEmbed подтвердила существование ролика и его автора-канала.',
  },
  {
    id: 'vid-rutube',
    title: 'СМЕРЧ В ЯКУТСКОМ СЕЛЕ, который срывал крыши в разгар лета',
    url: 'https://rutube.ru/video/7817c198e89b8f370598afed475fbc26',
    source: 'RuTube',
    publishedAt: 'не подтверждена',
    description:
      'Пересказ-сюжет о смерче в якутском селе с упоминанием срыва крыш, поваленных деревьев и повреждения клуба и ЛЭП. Вторичная переработка, не первичная запись.',
    confidence: 'не подтверждено',
    note:
      'Приводится только как ссылка на существующий сюжет. Соответствие исходной мобильной записи не доказано, поэтому ролик не встроен.',
  },
]
