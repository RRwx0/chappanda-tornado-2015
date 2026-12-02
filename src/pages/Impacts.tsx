import { PageHead, Panel, Badge, SourceLink, Warning } from '../components/ui'

interface Damage {
  object: string
  claim: string
  source: string
  reliability: string
  note: string
}

const damages: Damage[] = [
  {
    object: 'Частные жилые дома',
    claim: '14 пострадавших домов',
    source: 'SakhaPress, 13.07.2015',
    reliability: 'предварительно',
    note:
      'Число приведено журналистом со ссылкой на пресс-службу района. Официального акта комиссии в открытом доступе не обнаружено; категории повреждений (крыша, стены, полное разрушение) не раскрыты.',
  },
  {
    object: 'Детский сад',
    claim: 'Сорвана крыша',
    source: 'Видеозапись yakutsk.ru; SakhaPress',
    reliability: 'подтверждено видео',
    note:
      'Срыв крыши зафиксирован на мобильной записи. Название в публикации — «Саһарҕа», в реестре учреждение фигурирует как детский сад им. А.Я. Овчинниковой; тождество названий не подтверждено.',
  },
  {
    object: 'Информационно-культурный центр «Дьо5ур»',
    claim: 'Полностью уничтожена купольная стеклянная крыша',
    source: 'SakhaPress',
    reliability: 'предварительно',
    note: 'Кроме описания в тексте, фотоматериалов и акта осмотра в открытом доступе нет.',
  },
  {
    object: 'Линии электропередачи',
    claim: 'Повреждено 15 линий',
    source: 'SakhaPress',
    reliability: 'предварительно',
    note: 'Формулировка источника двусмысленна: «15 линий» может означать опоры, пролёты или участки.',
  },
  {
    object: 'Столбы связи',
    claim: '3 повреждённых столба',
    source: 'SakhaPress',
    reliability: 'предварительно',
    note: 'Иных подтверждений нет.',
  },
  {
    object: 'Федеральная трасса',
    claim: 'Движение затруднено из-за упавших деревьев',
    source: 'SakhaPress',
    reliability: 'по свидетельствам',
    note: 'Указание на «федеральную трассу» рядом с Чаппадой требует проверки: через район проходит региональная дорога «Вилюй».',
  },
  {
    object: 'Ущерб в деньгах',
    claim: '«Несколько миллионов рублей»',
    source: 'SakhaPress',
    reliability: 'не оценено',
    note: 'Без методики и без сметы. Это журналистская формулировка, а не результат оценки.',
  },
  {
    object: 'Пострадавшие среди людей',
    claim: 'Жертв нет',
    source: 'SakhaPress; ВКонтакте',
    reliability: 'согласовано',
    note: 'Два независимых канала сообщают об отсутствии погибших. Сведения о травмах не публиковались.',
  },
]

export default function Impacts() {
  return (
    <>
      <PageHead
        eyebrow="Последствия"
        title="Разрушения: что заявлено и насколько это подтверждено"
        lead={
          <>
            Единственный подробный перечень повреждений — публикация SakhaPress от 13 июля 2015 года.
            Она опирается на пресс-службу района и пересказ yakutsk.ru; официальные документы комиссии
            в открытый доступ не попали. Поэтому все цифры ниже — предварительные, а не итог расследования.
          </>
        }
      />

      <div className="mb-4">
        <Warning title="Противоречия в источниках">
          <ul className="ml-4 list-disc space-y-1">
            <li>
              Расстояние до Нюрбы: SakhaPress — «24 км», Википедия — «≈17 км по прямой». Вторая цифра
              относится к прямой линии, первая может учитывать дорогу.
            </li>
            <li>
              Продолжительность «более трёх часов» — слова местных жителей. При такой длительности
              вихрь должен был бы двигаться крайне медленно; этому нет инструментального подтверждения.
            </li>
            <li>
              «Диаметр воронки более 100 м» — впечатление очевидцев, подкреплённое ссылкой на фото «из
              Нюрбы», которых в публикации нет.
            </li>
          </ul>
        </Warning>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="По объектам">
          <div className="space-y-3">
            {damages.map((d) => (
              <div key={d.object} className="rounded-lg border border-ink-700 bg-ink-900/60 p-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="text-[13.5px] font-medium text-slate-100">{d.object}</div>
                  <Badge
                    kind={
                      d.reliability === 'подтверждено видео'
                        ? 'установлено'
                        : d.reliability === 'предварительно'
                          ? 'вероятно'
                          : d.reliability === 'не оценено'
                            ? 'не установлено'
                            : 'по свидетельствам'
                    }
                  >
                    {d.reliability}
                  </Badge>
                </div>
                <div className="mt-1 text-[13px] text-slate-200">{d.claim}</div>
                <div className="mt-0.5 text-[12px] text-slate-500">Источник: {d.source}</div>
                <p className="mt-1 text-[12.5px] leading-relaxed text-slate-400">{d.note}</p>
              </div>
            ))}
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel title="Сводка чисел">
            <div className="grid grid-cols-2 gap-2 text-center">
              {[
                ['14', 'частных домов'],
                ['15', 'линий ЛЭП'],
                ['3', 'столба связи'],
                ['1', 'детский сад'],
                ['1', 'центр «Дьо5ур»'],
                ['0', 'погибших (по сообщениям)'],
              ].map(([n, l]) => (
                <div key={l} className="rounded-lg border border-ink-700 bg-ink-900/70 p-3">
                  <div className="mono text-2xl text-slate-100">{n}</div>
                  <div className="text-[11.5px] leading-tight text-slate-500">{l}</div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[12px] leading-relaxed text-slate-500">
              Все числа — из одной публикации. Они не сверены с актами и не являются официальным итогом.
            </p>
          </Panel>

          <Panel title="Восстановление">
            <p className="text-[13px] leading-relaxed text-slate-300">
              Публикация 13 июля 2015 сообщает: «ведутся восстановительные работы», «население приняло
              участие в разборе деревьев и мусора». Дат начала и завершения, объёмов финансирования и
              перечня подрядчиков в открытых источниках нет.
            </p>
            <p className="mt-2 text-[12px] text-slate-500">
              Поздняя публикация о новой школе-саде на 150 мест в Чаппанде (за счёт дивидендов улуса и
              республики) не является прямой информацией о восстановлении после смерча и не
              использована как доказательство.
            </p>
          </Panel>

          <Panel title="Документы, которые следовало бы найти">
            <ul className="space-y-1 text-[13px] leading-relaxed text-slate-300">
              <li>• акт межведомственной комиссии администрации района;</li>
              <li>• сводка ГУ МЧС по РС(Я) за 9–13 июля 2015;</li>
              <li>• смета восстановления «Дьо5ур» и детского сада;</li>
              <li>• данные метеостанции Нюрба или ближайшего поста.</li>
            </ul>
            <p className="mt-2 text-[12px] text-slate-500">
              Ни один из этих документов в открытом доступе не обнаружен.{' '}
              <SourceLink href="https://sakhapress.ru/archives/199794">Первичная публикация</SourceLink>.
            </p>
          </Panel>
        </div>
      </div>
    </>
  )
}
