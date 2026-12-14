import {
  CountryId,
  CountryProfile,
  CrisisCard,
  LeaderboardEntry,
  MinistryId,
  MinistryProfile,
  SummitLeader,
} from '../types/game';

export const TARGET_GDP_TRILLIONS = 6.0;

export const COUNTRIES: CountryProfile[] = [
  {
    id: 'kz',
    name: 'Казахстан',
    code: 'KZ',
    tagline: 'Ресурсная и транзитная держава',
    bonusTitle: 'Евразийский мост',
    bonusDescription: '+35% к эффекту сделок в Энергетике и мягче штрафы Элит при дипломатии.',
    startingGdpTrillions: 0.35,
    startingStats: { economy: 54, people: 58, elites: 52, influence: 48 },
  },
  {
    id: 'us',
    name: 'США',
    code: 'US',
    tagline: 'Технологическая и военная сверхдержава',
    bonusTitle: 'Долларовая гегемония',
    bonusDescription: 'Мощный старт ВВП ($2.40T) и +30% к Влиянию, но острее реакция Народа.',
    startingGdpTrillions: 2.4,
    startingStats: { economy: 62, people: 46, elites: 48, influence: 76 },
  },
  {
    id: 'ae',
    name: 'ОАЭ',
    code: 'AE',
    tagline: 'Суверенный фонд и ИИ-хаб',
    bonusTitle: 'Суверенный капитал',
    bonusDescription: '+35% к Экономике от Финансов и ИИ, а также смягчение финансовых кризисов.',
    startingGdpTrillions: 0.62,
    startingStats: { economy: 74, people: 62, elites: 62, influence: 54 },
  },
  {
    id: 'ch',
    name: 'Швейцария',
    code: 'CH',
    tagline: 'Финансовый нейтралитет',
    bonusTitle: 'Альпийский щит',
    bonusDescription: 'Снижает потери Народа и Элит от кризисов на 25% и даёт бонус на Саммитах.',
    startingGdpTrillions: 0.88,
    startingStats: { economy: 64, people: 68, elites: 66, influence: 50 },
  },
  {
    id: 'jp',
    name: 'Япония',
    code: 'JP',
    tagline: 'Робототехника и технологии',
    bonusTitle: 'Техно-прорыв',
    bonusDescription: '+45% к росту ВВП от решений в сфере ИИ и Технологий.',
    startingGdpTrillions: 1.45,
    startingStats: { economy: 58, people: 60, elites: 56, influence: 58 },
  },
];

export const MINISTRIES: Record<MinistryId, MinistryProfile> = {
  energy: {
    id: 'energy',
    name: 'Энергетика',
    advisorTitle: 'Министр энергетики и ресурсов',
    advisorName: 'Аскар Садыков',
    portraitPath: '/src/assets/images/advisor_energy_1797258093017.jpg',
  },
  defense: {
    id: 'defense',
    name: 'Оборона',
    advisorTitle: 'Глава Совета безопасности',
    advisorName: 'Генерал Вейсс',
    portraitPath: '/src/assets/images/advisor_defense_1797258095697.jpg',
  },
  ai_tech: {
    id: 'ai_tech',
    name: 'ИИ и Технологии',
    advisorTitle: 'Комиссар по суверенному ИИ',
    advisorName: 'Линь Чэнь',
    portraitPath: '/src/assets/images/advisor_ai_tech_1797258093054.jpg',
  },
  finance: {
    id: 'finance',
    name: 'Финансы',
    advisorTitle: 'Глава Центробанка и Нацфонда',
    advisorName: 'Мадам Диало',
    portraitPath: '/src/assets/images/advisor_finance_1797258094022.jpg',
  },
  intel: {
    id: 'intel',
    name: 'Разведка',
    advisorTitle: 'Директор внешней разведки',
    advisorName: 'Артур Кейн',
    portraitPath: '/src/assets/images/advisor_intel_1797258094844.jpg',
  },
};

export const SUMMIT_LEADERS: SummitLeader[] = [
  {
    id: 'usa',
    countryCode: 'US',
    countryName: 'США',
    leaderName: 'Президент Вэнс',
    leaderTitle: 'Белый дом · Вашингтон',
    defaultRelation: 52,
    personality: 'Ставит условия по чипам и санкционным коридорам.',
  },
  {
    id: 'china',
    countryCode: 'CN',
    countryName: 'Китай',
    leaderName: 'Председатель Ли',
    leaderTitle: 'Чжуннаньхай · Пекин',
    defaultRelation: 55,
    personality: 'Предлагает мегакредиты в обмен на логистический контроль.',
  },
  {
    id: 'eu',
    countryCode: 'EU',
    countryName: 'Евросоюз',
    leaderName: 'Комиссар фон Берг',
    leaderTitle: 'Еврокомиссия · Брюссель',
    defaultRelation: 50,
    personality: 'Требует стандартов ESG и прозрачности ИИ-систем.',
  },
  {
    id: 'uae',
    countryCode: 'AE',
    countryName: 'ОАЭ',
    leaderName: 'Шейх Аль-Мактум',
    leaderTitle: 'ИИ-Совет · Абу-Даби',
    defaultRelation: 60,
    personality: 'Инвестирует миллиарды в суверенные дата-центры и космос.',
  },
  {
    id: 'japan',
    countryCode: 'JP',
    countryName: 'Япония',
    leaderName: 'Премьер Такахаси',
    leaderTitle: 'Кантэй · Токио',
    defaultRelation: 58,
    personality: 'Ищет партнёров по робототехнике и редкоземельным металлам.',
  },
];

export const CRISIS_DECK: CrisisCard[] = [
  {
    id: 'c_ai_01',
    ministry: 'ai_tech',
    title: 'Суверенный ИИ-кластер',
    description:
      'Частные корпорации просят отдать государственные дата-центры под обучение автономных нейросетей в обмен на 20% акций.',
    leftChoice: {
      label: 'Национализировать',
      delta: { economy: -6, people: 4, elites: -10, influence: 10, gdpDeltaTrillions: 0.25 },
      newsHeadline: 'Государство взяло под контроль стратегические вычислительные кластеры',
    },
    rightChoice: {
      label: 'Отдать бизнесу',
      delta: { economy: 12, people: -5, elites: 12, influence: 6, gdpDeltaTrillions: 0.42 },
      newsHeadline: 'Крупный бизнес запустил гонку коммерческих нейросетей нового поколения',
    },
  },
  {
    id: 'c_en_01',
    ministry: 'energy',
    title: 'Редкоземельный ультиматум',
    description:
      'Западный консорциум требует эксклюзив на добычу лития и галлия, обещая снять пошлины на экспорт.',
    leftChoice: {
      label: 'Свой консорциум',
      delta: { economy: -4, people: 8, elites: 6, influence: -6, gdpDeltaTrillions: 0.2 },
      newsHeadline: 'Страна отказалась от внешнего эксклюзива на стратегические металлы',
    },
    rightChoice: {
      label: 'Подписать контракт',
      delta: { economy: 14, people: -8, elites: 8, influence: 10, gdpDeltaTrillions: 0.45 },
      newsHeadline: 'Подписано многомиллиардное соглашение по поставкам лития и галлия',
    },
  },
  {
    id: 'c_fin_01',
    ministry: 'finance',
    title: 'Резервы Нацфонда',
    description:
      'На фоне турбулентности рынков банкиры предлагают влить $40 млрд из резервов в мегапроект орбитальной связи.',
    leftChoice: {
      label: 'Сохранить резервы',
      delta: { economy: 5, people: 6, elites: -8, influence: -5, gdpDeltaTrillions: 0.08 },
      newsHeadline: 'Центробанк заморозил траты резервов ради жёсткой стабильности валюты',
    },
    rightChoice: {
      label: 'Инвестировать в рывок',
      delta: { economy: -8, people: -4, elites: 10, influence: 14, gdpDeltaTrillions: 0.55 },
      newsHeadline: 'Суверенный фонд направил десятки миллиардов в орбитальный ИИ-проект',
    },
  },
  {
    id: 'c_def_01',
    ministry: 'defense',
    title: 'Инцидент в стратосфере',
    description:
      'Неопознанный разведывательный дрон вошёл в воздушное пространство над ключевым космодромом.',
    leftChoice: {
      label: 'Нота протеста',
      delta: { economy: 4, people: -6, elites: -5, influence: -8, gdpDeltaTrillions: 0.05 },
      newsHeadline: 'МИД ограничился жёсткой нотой после инцидента у космодрома',
    },
    rightChoice: {
      label: 'Сбить немедленно',
      delta: { economy: -5, people: 10, elites: 6, influence: 12, gdpDeltaTrillions: 0.15 },
      newsHeadline: 'ПВО уничтожила чужой беспилотник над стратегическим космодромом',
    },
  },
  {
    id: 'c_int_01',
    ministry: 'intel',
    title: 'Компромат на министра',
    description:
      'Разведка перехватила офшорные счета главы энергетического блока. Элиты ждут вашего хода.',
    leftChoice: {
      label: 'Публичный арест',
      delta: { economy: -6, people: 14, elites: -14, influence: 6, gdpDeltaTrillions: 0.12 },
      newsHeadline: 'Громкий антикоррупционный арест потряс высший эшелон власти',
    },
    rightChoice: {
      label: 'Сделать рычагом',
      delta: { economy: 8, people: -8, elites: 12, influence: 5, gdpDeltaTrillions: 0.25 },
      newsHeadline: 'В правительстве произошла тихая перестановка без публичных скандалов',
    },
  },
  {
    id: 'c_ai_02',
    ministry: 'ai_tech',
    title: 'Автоматизация госаппарата',
    description:
      'Нейросеть готова заменить 40% чиновников и мгновенно ускорить тендеры, но профсоюзы и кланы в ярости.',
    leftChoice: {
      label: 'Отложить реформу',
      delta: { economy: -5, people: 5, elites: 10, influence: -6, gdpDeltaTrillions: 0.04 },
      newsHeadline: 'Цифровое сокращение госаппарата отложено под давлением ведомств',
    },
    rightChoice: {
      label: 'Внедрить ИИ-управление',
      delta: { economy: 14, people: -6, elites: -12, influence: 12, gdpDeltaTrillions: 0.48 },
      newsHeadline: 'Государственные закупки полностью переведены под контроль нейросети',
    },
  },
  {
    id: 'c_en_02',
    ministry: 'energy',
    title: 'Атомная станция для ИИ',
    description:
      'Гиперскейлеры требуют построить новую АЭС для питания вычислительных заводов. Экологи собирают митинг.',
    leftChoice: {
      label: 'Солнечная генерация',
      delta: { economy: -7, people: 12, elites: -4, influence: 4, gdpDeltaTrillions: 0.14 },
      newsHeadline: 'Правительство сделало ставку на зелёную энергетику вместо АЭС',
    },
    rightChoice: {
      label: 'Строить АЭС',
      delta: { economy: 12, people: -12, elites: 10, influence: 8, gdpDeltaTrillions: 0.52 },
      newsHeadline: 'Утверждено строительство АЭС для питания гигантских ИИ-кластеров',
    },
  },
  {
    id: 'c_fin_02',
    ministry: 'finance',
    title: 'Крипто-хаб и цифровой рубль/тенге',
    description:
      'Крупнейшая криптобиржа мира просит лицензию на безлимитный клиринг в вашей юрисдикции.',
    leftChoice: {
      label: 'Отказать ради рейтинга',
      delta: { economy: -4, people: 2, elites: -6, influence: 8, gdpDeltaTrillions: 0.1 },
      newsHeadline: 'Финансовый регулятор закрыл двери для агрессивного криптокапитала',
    },
    rightChoice: {
      label: 'Открыть криптогавань',
      delta: { economy: 15, people: -4, elites: 10, influence: -8, gdpDeltaTrillions: 0.45 },
      newsHeadline: 'Страна превратилась в крупнейший суверенный крипто-финансовый хаб',
    },
  },
  {
    id: 'c_def_02',
    ministry: 'defense',
    title: 'Орбитальный рой спутников',
    description:
      'Военные предлагают запустить двойного назначения спутниковую группировку, закрывающую небо от чужой разведки.',
    leftChoice: {
      label: 'Только гражданский космос',
      delta: { economy: 5, people: 6, elites: -6, influence: -5, gdpDeltaTrillions: 0.18 },
      newsHeadline: 'Космическая программа сфокусировалась на гражданской связи и навигации',
    },
    rightChoice: {
      label: 'Запустить военный рой',
      delta: { economy: -10, people: -4, elites: 10, influence: 16, gdpDeltaTrillions: 0.38 },
      newsHeadline: 'Вывод орбитальной группировки вызвал тревогу в мировых штабах',
    },
  },
  {
    id: 'c_int_02',
    ministry: 'intel',
    title: 'Кибератака на энергосети',
    description:
      'Хакеры-наёмники парализовали платёжные терминалы в столице. Разведка предлагает ответный удар по их серверам.',
    leftChoice: {
      label: 'Усилить оборону',
      delta: { economy: -6, people: 4, elites: 4, influence: -4, gdpDeltaTrillions: 0.1 },
      newsHeadline: 'Киберщит отразил атаку на финансовую инфраструктуру без эскалации',
    },
    rightChoice: {
      label: 'Ответный киберудар',
      delta: { economy: -4, people: 8, elites: 6, influence: 14, gdpDeltaTrillions: 0.22 },
      newsHeadline: 'Загадочный блэкаут накрыл зарубежные серверы после атаки на столицу',
    },
  },
  {
    id: 'c_fin_03',
    ministry: 'finance',
    title: 'Налог на сверхбогатых',
    description:
      'Инфляция бьёт по улицам. Советники предлагают экстренный сбор 15% с олигархических холдингов на субсидии.',
    leftChoice: {
      label: 'Защитить капитал',
      delta: { economy: 8, people: -12, elites: 12, influence: 2, gdpDeltaTrillions: 0.24 },
      newsHeadline: 'Власти отказались от налога на корпорации несмотря на рост цен',
    },
    rightChoice: {
      label: 'Ввести спецналог',
      delta: { economy: -4, people: 14, elites: -14, influence: 4, gdpDeltaTrillions: 0.18 },
      newsHeadline: 'Олигархические холдинги обложены экстренным сбором в пользу населения',
    },
  },
  {
    id: 'c_ai_03',
    ministry: 'ai_tech',
    title: 'Утечка квантового алгоритма',
    description:
      'Молодой учёный создал прорывной метод шифрования, но зарубежный фонд предлагает ему $200M и переезд.',
    leftChoice: {
      label: 'Ограничить выезд',
      delta: { economy: -2, people: -8, elites: 6, influence: 6, gdpDeltaTrillions: 0.2 },
      newsHeadline: 'Квантовая лаборатория переведена в закрытый секретный режим',
    },
    rightChoice: {
      label: 'Дать $300M и лабораторию',
      delta: { economy: -8, people: 8, elites: 4, influence: 12, gdpDeltaTrillions: 0.58 },
      newsHeadline: 'Национальный квантовый институт получил рекордное финансирование',
    },
  },
  {
    id: 'c_en_03',
    ministry: 'energy',
    title: 'Транскаспийский мегакоридор',
    description:
      'Соседи предлагают проложить кабель высокой мощности и трубопровод в обход старых маршрутов.',
    leftChoice: {
      label: 'Сохранить статус-кво',
      delta: { economy: -4, people: 2, elites: 6, influence: -8, gdpDeltaTrillions: 0.08 },
      newsHeadline: 'Переговоры по новому транскаспийскому энергокоридору заморожены',
    },
    rightChoice: {
      label: 'Пробить коридор',
      delta: { economy: 12, people: 4, elites: -6, influence: 14, gdpDeltaTrillions: 0.5 },
      newsHeadline: 'Запущен новый транскаспийский маршрут энергии и данных',
    },
  },
  {
    id: 'c_def_03',
    ministry: 'defense',
    title: 'Частная военная корпорация',
    description:
      'Влиятельный магнат хочет создать частную армию для охраны рудников и зарубежных портов.',
    leftChoice: {
      label: 'Запретить ЧВК',
      delta: { economy: -2, people: 8, elites: -10, influence: 4, gdpDeltaTrillions: 0.1 },
      newsHeadline: 'Силовая монополия государства подтверждена жёстким запретом ЧВК',
    },
    rightChoice: {
      label: 'Разрешить под контрактом',
      delta: { economy: 8, people: -10, elites: 12, influence: 10, gdpDeltaTrillions: 0.28 },
      newsHeadline: 'Частные охранные структуры получили мандат на защиту зарубежных активов',
    },
  },
  {
    id: 'c_int_03',
    ministry: 'intel',
    title: 'Утечка секретного досье',
    description:
      'Оппозиционные медиа готовят расследование о ваших переговорах с мировыми синдикатами.',
    leftChoice: {
      label: 'Выступить открыто',
      delta: { economy: -4, people: 10, elites: -8, influence: 6, gdpDeltaTrillions: 0.12 },
      newsHeadline: 'Глава государства провёл откровенный брифинг по итогам закрытых сделок',
    },
    rightChoice: {
      label: 'Блокировать публикацию',
      delta: { economy: 4, people: -12, elites: 10, influence: -6, gdpDeltaTrillions: 0.18 },
      newsHeadline: 'Оппозиционные ресурсы столкнулись с техническими сбоями перед релизом',
    },
  },
  {
    id: 'c_ai_04',
    ministry: 'ai_tech',
    title: 'Биотехнологии долголетия',
    description:
      'Стартап предлагает запустить в столице экспериментальные клиники клеточного омоложения для мировой элиты.',
    leftChoice: {
      label: 'Требовать долгих тестов',
      delta: { economy: -4, people: 8, elites: -8, influence: 2, gdpDeltaTrillions: 0.12 },
      newsHeadline: 'Минздрав ввёл строгий мораторий на экспериментальные био-клиники',
    },
    rightChoice: {
      label: 'Открыть особую зону',
      delta: { economy: 12, people: -6, elites: 14, influence: 10, gdpDeltaTrillions: 0.62 },
      newsHeadline: 'Миллиардеры со всего мира устремились в новую зону биотехнологий',
    },
  },
  {
    id: 'c_fin_04',
    ministry: 'finance',
    title: 'Угроза вторичных санкций',
    description:
      'Финансовый мониторинг предупреждает: транзит высокотехнологичных чипов через ваши банки вызвал ярость регуляторов.',
    leftChoice: {
      label: 'Закрыть серый транзит',
      delta: { economy: -10, people: 4, elites: -6, influence: 12, gdpDeltaTrillions: 0.14 },
      newsHeadline: 'Банковский сектор полностью перекрыл спорные транзитные схемы',
    },
    rightChoice: {
      label: 'Создать теневые банки',
      delta: { economy: 14, people: -4, elites: 10, influence: -14, gdpDeltaTrillions: 0.45 },
      newsHeadline: 'Объёмы закрытого финансового клиринга побили рекорды на фоне угроз санкций',
    },
  },
  {
    id: 'c_en_04',
    ministry: 'energy',
    title: 'Космический лифт и гелий-3',
    description:
      'Инженеры просят $80 млрд на орбитальную станцию переработки солнечной энергии и лунного топлива.',
    leftChoice: {
      label: 'Слишком рискованно',
      delta: { economy: 6, people: 4, elites: -4, influence: -6, gdpDeltaTrillions: 0.08 },
      newsHeadline: 'Проект орбитальной энергостанции отложен как преждевременный',
    },
    rightChoice: {
      label: 'Финансировать прорыв',
      delta: { economy: -10, people: 6, elites: 8, influence: 16, gdpDeltaTrillions: 0.78 },
      newsHeadline: 'Орбитальная энергопрограмма вывела страну в лидеры новой космической гонки',
    },
  },
  {
    id: 'c_def_04',
    ministry: 'defense',
    title: 'Восстание на периферии',
    description:
      'Из-за роста тарифов в промышленном городе вспыхнули забастовки и блокада железной дороги.',
    leftChoice: {
      label: 'Диалог и субсидии',
      delta: { economy: -10, people: 14, elites: -8, influence: 4, gdpDeltaTrillions: 0.08 },
      newsHeadline: 'Правительство пошло на уступки бастующим и заморозило тарифы',
    },
    rightChoice: {
      label: 'Ввести нацгвардию',
      delta: { economy: 6, people: -15, elites: 10, influence: -8, gdpDeltaTrillions: 0.18 },
      newsHeadline: 'Силовики жёстко разблокировали железнодорожный узел в промзоне',
    },
  },
  {
    id: 'c_int_04',
    ministry: 'intel',
    title: 'Тайный альянс на Востоке',
    description:
      'Иностранный посланник предлагает секретный обмен технологиями дронов в обход мировых договоров.',
    leftChoice: {
      label: 'Соблюдать нейтралитет',
      delta: { economy: 2, people: 6, elites: -4, influence: 8, gdpDeltaTrillions: 0.14 },
      newsHeadline: 'Держава подтвердила приверженность прозрачным международным пактам',
    },
    rightChoice: {
      label: 'Подписать тайно',
      delta: { economy: 10, people: -6, elites: 8, influence: -10, gdpDeltaTrillions: 0.44 },
      newsHeadline: 'Слухи о секретной технологической сделке взбудоражили дипломатов',
    },
  },
];

export const BENCHMARK_LEADERBOARD: LeaderboardEntry[] = [
  {
    id: 'bench_1',
    countryId: 'us',
    countryName: 'США',
    rulerTitle: '«Техно-Император»',
    score: 9420,
    peakGdpTrillions: 6.45,
    turnsSurvived: 22,
    outcome: 'VICTORY',
    isPlayer: false,
    timestamp: 1700000001,
  },
  {
    id: 'bench_2',
    countryId: 'kz',
    countryName: 'Казахстан',
    rulerTitle: '«Кибер-Хан»',
    score: 8890,
    peakGdpTrillions: 6.18,
    turnsSurvived: 26,
    outcome: 'VICTORY',
    isPlayer: false,
    timestamp: 1700000002,
  },
  {
    id: 'bench_3',
    countryId: 'ae',
    countryName: 'ОАЭ',
    rulerTitle: '«Архитектор ИИ»',
    score: 7940,
    peakGdpTrillions: 6.02,
    turnsSurvived: 24,
    outcome: 'VICTORY',
    isPlayer: false,
    timestamp: 1700000003,
  },
  {
    id: 'bench_4',
    countryId: 'jp',
    countryName: 'Япония',
    rulerTitle: '«Сингулярный Сёгун»',
    score: 6450,
    peakGdpTrillions: 4.82,
    turnsSurvived: 19,
    outcome: 'DEFEAT',
    isPlayer: false,
    timestamp: 1700000004,
  },
  {
    id: 'bench_5',
    countryId: 'ch',
    countryName: 'Швейцария',
    rulerTitle: '«Железный Реформатор»',
    score: 5210,
    peakGdpTrillions: 3.45,
    turnsSurvived: 16,
    outcome: 'DEFEAT',
    isPlayer: false,
    timestamp: 1700000005,
  },
];

export function getCountryById(id: CountryId): CountryProfile {
  return COUNTRIES.find((c) => c.id === id) || COUNTRIES[0];
}
