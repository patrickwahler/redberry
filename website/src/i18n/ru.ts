import { SITE } from '../data/site';
import type { Translations } from './types';

export const ru: Translations = {
  meta: {
    tagline: 'Open-Source ПО для Minecraft-сервера на Raspberry Pi',
    keywords:
      'сервер Minecraft Raspberry Pi, Raspberry Pi 5 сервер Minecraft, Raspberry Pi 4 сервер Minecraft, PaperMC Purpur Leaf Fabric Vanilla Raspberry Pi, Java 21 Java 25 ARM64, панель Minecraft, образ Raspberry Pi OS img.xz, RedBerry Minecraft',
    pages: {
      home: {
        title: 'Главная',
        description:
          'RedBerry превращает Raspberry Pi 4 или 5 в лёгкий open-source сервер Minecraft с 5 ядрами (PaperMC, Purpur, Leaf, Fabric, Vanilla) и автоматическим выбором Java 21 и 25.',
      },
      guide: {
        title: 'Пошаговая инструкция',
        description:
          'Понятная инструкция по RedBerry: запись SD-карты через Raspberry Pi Imager, вход по redberry.local, запуск первого сервера Minecraft и OTA-обновления в 1 клик.',
      },
      hardware: {
        title: 'Список оборудования',
        description:
          'Рекомендуемое оборудование для Minecraft-сервера RedBerry на Raspberry Pi: Raspberry Pi 4/5, microSD класса A2, официальный блок питания, активное охлаждение и Gigabit Ethernet.',
      },
      download: {
        title: 'Скачать',
        description: `Скачайте официальный образ RedBerry для Raspberry Pi (${SITE.imageFilename}) с GitHub Releases — с проверкой SHA256 и списком изменений.`,
      },
    },
  },
  a11y: {
    skipToMain: 'Перейти к основному содержимому',
    homeAriaLabel: 'RedBerry Главная',
    primaryNav: 'Основная навигация',
    languageSwitcher: 'Выбор языка',
    themeSwitchToDark: 'Переключить на тёмную тему',
    themeSwitchToLight: 'Переключить на светлую тему',
    themeLabelDark: 'Тёмная',
    themeLabelLight: 'Светлая',
    menuButton: 'Меню',
    copyButton: 'Копировать',
    copiedButton: 'Скопировано',
    copySuccess: 'Команда скопирована в буфер обмена.',
    copyError: 'Не удалось скопировать. Выделите и скопируйте текст вручную.',
    heroStatsLabel: 'Ключевые преимущества',
    previewLabel: 'Пример интерфейса панели RedBerry',
    osTabsLabel: 'Операционная система для Raspberry Pi Imager',
  },
  nav: {
    home: 'Главная',
    guide: 'Инструкция',
    hardware: 'Железо',
    download: 'Скачать',
    github: 'GitHub',
  },
  footer: {
    brandHeading: `${SITE.name} — Open-Source ОС для Minecraft`,
    brandSummaryBeforeLicense:
      'Бесплатное лёгкое ПО для Minecraft-сервера на Raspberry Pi 4 и 5. Распространяется по ',
    licenseName: 'лицензии MIT',
    brandSummaryAfterLicense: '.',
    docsHeading: 'Документация',
    docLinks: {
      home: 'Главная',
      guide: 'Пошаговая инструкция',
      hardware: 'Список оборудования',
      download: 'Скачать образ',
    },
    communityHeading: 'Open Source и сообщество',
    communityLinks: {
      github: 'Репозиторий GitHub',
      contributing: 'Как помочь проекту',
      releases: 'Релизы и изменения',
      sponsors: 'Поддержать проект',
    },
    bottomLeft: 'RedBerry — 100% Open Source (лицензия MIT): без подписок и платных ограничений.',
    bottomRight:
      'Minecraft — товарный знак Mojang AB. Проект не связан официально с Mojang или Raspberry Pi.',
  },
  sponsor: {
    badge: '100% Open Source · Лицензия MIT',
    heading: 'Бесплатно для всех — открытая разработка',
    description:
      'RedBerry полностью открыт, без рекламы и скрытых платежей. Если RedBerry экономит ваше время или помогает вашему сообществу, поддержите проект звездой на GitHub, pull request или добровольным пожертвованием на тестовое железо и хостинг.',
    contributeGithub: 'Участвовать на GitHub',
    githubSponsors: 'GitHub Sponsors',
    supportKofi: 'Поддержать на Ko-fi',
    creatorSite: 'bitekenny.com',
  },
  home: {
    heroBadge: `Open Source · Лицензия MIT · Raspberry Pi 4 & 5 · ${SITE.version}`,
    heroTitle: 'Превратите Raspberry Pi в сервер Minecraft — готов за 5 минут.',
    heroLeadBeforeCode:
      'RedBerry — это лёгкий и полностью бесплатный образ операционной системы для Raspberry Pi. Запишите SD-карту, включите плату и управляйте мирами PaperMC, Purpur, Leaf, Fabric или Vanilla прямо из браузера по адресу ',
    heroLeadAfterCode: '.',
    ctaDownload: `Скачать образ (${SITE.version})`,
    ctaGuide: 'Пошаговая инструкция',
    stats: [
      { value: '~20 МБ', label: 'ОЗУ для Go-бэкенда' },
      { value: '5 ядер', label: 'Paper, Purpur, Leaf, Fabric, Vanilla' },
      { value: 'Java 21 и 25', label: 'Автовыбор среды Java' },
      { value: 'EN / DE UI', label: 'Двуязычная панель WCAG 2.2 AA' },
    ],
    preview: {
      cpuLabel: 'Загрузка CPU',
      ramLabel: 'Свободно ОЗУ',
      tempLabel: 'Температура',
      instance1Name: 'Семейное выживание',
      instance1Meta: 'PaperMC 1.21.4 · Порт 25565 · 3,0 ГБ ОЗУ',
      instance1Status: 'Онлайн · 5/12',
      instance2Name: 'Лаборатория Fabric',
      instance2Meta: 'Fabric 1.21.4 · Порт 25566 · 2,0 ГБ ОЗУ',
      instance2Status: 'Остановлен',
    },
    featuresHeading: 'Создано для максимальной производительности на Raspberry Pi',
    featuresSubtitle:
      'Без тяжёлых веб-стеков, без накладных расходов Docker и без терминала: RedBerry выжимает максимум из железа Raspberry Pi.',
    features: [
      {
        num: '01',
        title: 'Plug & Play',
        codeBadge: '.img.xz',
        description:
          'Готовый 64-битный образ для Raspberry Pi Imager: автоматические Java 21 и 25, mDNS (redberry.local) и серверный демон работают сразу из коробки.',
      },
      {
        num: '02',
        title: 'Go-бэкенд (~20 МБ ОЗУ)',
        description:
          'Единый статический бинарный файл на Go потребляет минимум памяти и почти не нагружает процессор в простое, оставляя максимум ОЗУ для миров Minecraft.',
      },
      {
        num: '03',
        title: 'Мульти-инстансы и RAM Guard',
        description:
          'Запускайте несколько серверов Minecraft одновременно на разных портах. Встроенный RAM Guard защищает от нехватки памяти и зависаний.',
      },
      {
        num: '04',
        title: '5 ядер сервера и авто-Java 21/25',
        description:
          'Устанавливайте PaperMC, Purpur, Leaf, Fabric или официальный Vanilla прямо в браузере. RedBerry сам выбирает Java 21 или Java 25 под нужную версию Minecraft.',
      },
      {
        num: '05',
        title: 'OTA-обновления в 1 клик',
        description:
          'Обновляйте RedBerry прямо из веб-панели. Файлы программы (/opt/redberry) и миры (/var/lib/redberry) строго разделены, с проверкой SHA256 и автооткатом.',
      },
      {
        num: '06',
        title: 'Двуязычная панель EN/DE и WCAG 2.2 AA',
        description:
          'Админ-панель поддерживает английский и немецкий языки, контрастные светлую и тёмную темы, полное управление с клавиатуры и адаптивный дизайн.',
      },
    ],
    quickstartHeading: 'От чистой SD-карты до игры за 3 шага',
    quickstartSubtitle: 'Опыт работы с Linux не требуется — ни одной команды в терминале.',
    quickstartSteps: [
      {
        num: '1',
        title: 'Запишите образ',
        description: `Скачайте ${SITE.imageFilename} и запишите его на карту microSD с помощью официального Raspberry Pi Imager.`,
      },
      {
        num: '2',
        title: 'Подключите и запустите',
        description:
          'Вставьте microSD, подключите кабель Ethernet и питание USB-C, затем подождите 1–2 минуты до завершения первого запуска.',
      },
      {
        num: '3',
        title: 'Создайте мир и играйте',
        description:
          'Откройте http://redberry.local, выберите одно из 5 ядер (PaperMC, Purpur, Leaf, Fabric или Vanilla), примите EULA и подключайтесь из Minecraft.',
      },
    ],
    quickstartCta: 'Открыть полную пошаговую инструкцию',
    hardwareHeading: 'Что понадобится: список оборудования',
    hardwareSubtitle:
      'Для стабильной работы 24/7 без повреждения миров мы рекомендуем эти пять компонентов. На странице оборудования также доступно сравнение Pi 4 и Pi 5.',
    hardwareCta: 'Смотреть полный список оборудования и рекомендации',
  },
  hardware: {
    badge: 'Рекомендуемое оборудование · Raspberry Pi 4 & 5',
    heading: 'Список оборудования для вашего Minecraft-сервера',
    lead: 'RedBerry работает на любом 64-битном Raspberry Pi 4 или Raspberry Pi 5. Надёжный блок питания, активное охлаждение и быстрая карта microSD класса A2 обеспечат стабильную работу 24/7.',
    checklistHeading: '5 основных компонентов',
    disclosureStrong: 'Примечание о прозрачности:',
    disclosureBeforeStar: ' Ссылки, отмеченные ',
    disclosureAfterStar:
      ', являются партнёрскими ссылками на рекомендуемое оборудование без дополнительной платы для вас. Сам RedBerry всегда на 100% бесплатен и открыт.',
    comparisonHeading: 'Какой Raspberry Pi подойдёт вашей компании?',
    comparisonSubtitleBefore:
      'Ориентировочные показатели для современных версий Minecraft (1.21+) на PaperMC, Purpur или Leaf при сбалансированной дальности прорисовки (от ',
    comparisonSubtitleBetween: ' до ',
    comparisonSubtitleAfter: ').',
    tableCaption: 'Сравнение производительности поддерживаемых моделей Raspberry Pi для RedBerry',
    tableHeaders: {
      model: 'Модель',
      players: 'Рекомендуемое число игроков',
      instances: 'Одновременные серверы',
      power: 'Типичное потребление',
      summary: 'Итог',
    },
    comparisonRows: [
      {
        model: 'Raspberry Pi 4 (4 ГБ)',
        players: '4–8 игроков',
        instances: '1 сервер (до ~2,8 ГБ ОЗУ)',
        power: '~4–6 Вт',
        summary: 'Отличный старт для небольшой компании друзей',
      },
      {
        model: 'Raspberry Pi 4 (8 ГБ)',
        players: '6–12 игроков',
        instances: '1–2 сервера',
        power: '~5–7 Вт',
        summary: 'Запас памяти для резервных копий и второго мира',
      },
      {
        model: 'Raspberry Pi 5 (4 ГБ)',
        players: '6–12 игроков',
        instances: '1 сервер (до ~2,8 ГБ ОЗУ)',
        power: '~5–9 Вт',
        summary: 'Заметно более быстрая генерация чанков и сохранение мира',
      },
      {
        model: 'Raspberry Pi 5 (8 ГБ)',
        players: '10–20+ игроков',
        instances: '2–3 сервера одновременно',
        power: '~6–10 Вт',
        summary: 'Лучший выбор для плавной и стабильной игры',
      },
    ],
    ctaDownload: 'Скачать образ RedBerry',
    ctaGuide: 'Перейти к инструкции',
    items: [
      {
        id: 'raspberry-pi',
        title: 'Raspberry Pi 5 (8 ГБ) или Pi 4 (4–8 ГБ)',
        category: 'Рекомендуемое оборудование',
        badge: 'Основная плата',
        summary:
          'Raspberry Pi 5 с 8 ГБ ОЗУ обеспечивает лучшую скорость генерации чанков и тянет несколько серверов Minecraft одновременно. Raspberry Pi 4 (4 или 8 ГБ) отлично подходит для небольших групп.',
        specs: [
          '4 ГБ ОЗУ: оптимально для 1 сервера на 4–8 игроков',
          '8 ГБ ОЗУ: оптимально для 8–20+ игроков или нескольких серверов',
          '64-битный процессор ARMv8 (официальная поддержка Pi 4 и Pi 5)',
        ],
        affiliateLabel: 'Смотреть Raspberry Pi 5 (8 ГБ) *',
      },
      {
        id: 'microsd',
        title: 'Карта microSD (от 32 ГБ, класс A2)',
        category: 'Рекомендуемое оборудование',
        badge: 'Накопитель',
        summary:
          'Minecraft постоянно записывает чанки и резервные копии. Быстрая карта класса A2 (например, SanDisk Extreme или Samsung PRO Plus) избавляет от лагов сохранения и служит намного дольше.',
        specs: [
          'Минимум 32 ГБ (рекомендуется 64 ГБ при частых бэкапах)',
          'Класс производительности A2 и UHS-I U3 / V30',
          'Надёжный ресурс брендовой памяти для защиты ваших миров',
        ],
        affiliateLabel: 'Смотреть SanDisk Extreme 64 ГБ A2 *',
      },
      {
        id: 'power-supply',
        title: 'Официальный блок питания USB-C (27 Вт Pi 5 / 15 Вт Pi 4)',
        category: 'Рекомендуемое оборудование',
        badge: 'Питание',
        summary:
          'Зарядки от телефонов часто проседают по напряжению под нагрузкой. Официальный блок питания Raspberry Pi защитит сервер от внезапных перезагрузок и повреждения миров.',
        specs: [
          'Raspberry Pi 5: официальный БП USB-C PD 27 Вт (5 В / 5 А)',
          'Raspberry Pi 4: официальный БП USB-C 15 Вт (5,1 В / 3 А)',
          'Рассчитан на стабильную круглосуточную работу 24/7',
        ],
        affiliateLabel: 'Смотреть стартовый комплект Pi 5 (с БП и кулером) *',
      },
      {
        id: 'cooling',
        title: 'Активное охлаждение и корпус (Active Cooler)',
        category: 'Рекомендуемое оборудование',
        badge: 'Охлаждение',
        summary:
          'Генерация новых чанков сильно нагружает процессор. Активное охлаждение предотвращает троттлинг и держит сервер на стабильных 20 TPS.',
        specs: [
          'Pi 5: официальный Raspberry Pi Active Cooler или вентилируемый корпус',
          'Pi 4: алюминиевый корпус-радиатор или корпус с вентилятором',
          'RedBerry показывает температуру CPU в реальном времени в панели',
        ],
        affiliateLabel: 'Смотреть комплект Pi 5 4 ГБ (с корпусом и кулером) *',
      },
      {
        id: 'ethernet',
        title: 'Кабель Gigabit Ethernet (Cat 6)',
        category: 'Рекомендуемое оборудование',
        badge: 'Сеть',
        summary:
          'Прямое подключение к роутеру даёт минимальный пинг, ноль потерь пакетов и мгновенный plug-and-play доступ по http://redberry.local без настройки Wi-Fi.',
        specs: [
          'Патч-корд Cat 6 или Cat 6a (1–3 метра в зависимости от роутера)',
          'Plug & Play: DHCP + mDNS работают автоматически при первом запуске',
          'Более стабильная задержка по сравнению с Wi-Fi для всех игроков',
        ],
        affiliateLabel: 'Читать заметки о сети',
      },
    ],
  },
  guide: {
    badge: 'Время настройки: ~5–10 минут · Опыт в Linux не нужен',
    heading: 'Пошаговая инструкция по установке',
    lead: 'Шесть простых шагов от чистой карты microSD до работающего сервера Minecraft на Raspberry Pi 4 или Raspberry Pi 5.',
    stepsHeading: 'Настройка за 6 шагов',
    step1: {
      titleBeforeCode: 'Скачайте образ RedBerry (',
      titleAfterCode: ')',
      bodyBeforeLink: `Скачайте актуальный образ ${SITE.imageFilename} на нашей `,
      bodyLinkText: 'странице загрузки',
      bodyAfterLink: ' или напрямую с GitHub Releases.',
      calloutTitle: 'Совет: не распаковывайте архив',
      calloutBodyBeforeStrong: 'Файл .img.xz ',
      calloutStrong: 'не нужно',
      calloutBodyAfterStrong:
        ' предварительно распаковывать — Raspberry Pi Imager умеет записывать сжатые образы .img.xz напрямую.',
      btnDownload: 'Перейти к загрузке',
      btnImager: 'Скачать Raspberry Pi Imager',
    },
    step2: {
      title: 'Запишите карту microSD через Raspberry Pi Imager',
      introBeforeStrong:
        'Вставьте карту microSD (от 32 ГБ) в компьютер и запустите официальную программу ',
      introStrong: 'Raspberry Pi Imager',
      introAfterStrong: '. Выберите вашу операционную систему ниже:',
      tabs: {
        windows: 'Windows',
        macos: 'macOS',
        linux: 'Linux',
      },
      windowsSteps: [
        'Запустите скачанный установщик .exe программы Raspberry Pi Imager и откройте её.',
        'В разделе «Устройство Raspberry Pi» выберите Raspberry Pi 5 или Raspberry Pi 4.',
        'Нажмите «Выбрать ОС», прокрутите в самый низ и выберите «Использовать свой образ».',
        `Укажите скачанный файл ${SITE.imageFilename} из папки «Загрузки».`,
        'Нажмите «Выбрать накопитель» и укажите карту microSD (все данные на карте будут удалены).',
        'Нажмите «Далее». На вопрос о применении настроек ОС обязательно выберите «Нет» — RedBerry уже настроен.',
        'Дождитесь окончания записи и проверки, затем безопасно извлеките карту.',
      ],
      macosSteps: [
        'Откройте образ .dmg Raspberry Pi Imager, перетащите приложение в «Программы» и запустите его.',
        'Выберите модель Raspberry Pi (Pi 5 или Pi 4).',
        `Нажмите «Выбрать ОС» → внизу списка «Использовать свой образ» и выберите ${SITE.imageFilename}.`,
        'Нажмите «Выбрать накопитель» и укажите вашу карту microSD.',
        'Нажмите «Далее» и выберите «Нет» для настроек ОС (ручная настройка SSH не требуется).',
        'При запросе введите пароль администратора macOS для разрешения записи на диск.',
        'После завершения macOS автоматически отключит карту — её можно сразу извлечь.',
      ],
      linuxSteps: [
        'Установите Raspberry Pi Imager через пакетный менеджер (например, sudo apt install rpi-imager или Flatpak) и запустите rpi-imager.',
        'Выберите модель Raspberry Pi (Pi 5 или Pi 4).',
        `Выберите «Выбрать ОС» → «Использовать свой образ» → ${SITE.imageFilename}.`,
        'Укажите карту microSD в разделе «Выбрать накопитель».',
        'Нажмите «Далее» и выберите «Нет» в настройках ОС — RedBerry сам настроит сеть, mDNS и сервисы.',
        'Дождитесь завершения проверки и извлеките microSD.',
      ],
      calloutTitle: 'Ручной SSH не требуется',
      calloutBody:
        'Вам не нужно включать SSH или создавать пользователя Linux в Raspberry Pi Imager. RedBerry запускается сразу как готовый сервер с веб-панелью.',
    },
    step3: {
      title: 'Вставьте SD-карту, подключите кабели и подождите 1–2 минуты',
      items: [
        'Вставьте записанную карту microSD в Raspberry Pi.',
        'Подключите Raspberry Pi к роутеру или коммутатору кабелем Ethernet.',
        'Последним подключите официальный блок питания USB-C. Плата включится автоматически.',
        'Подождите 1–2 минуты при первом запуске: RedBerry автоматически расширит файловую систему на весь объём microSD и запустит службу.',
      ],
    },
    step4: {
      titleBeforeCode: 'Откройте ',
      titleAfterCode: ' в браузере',
      intro:
        'На любом компьютере, смартфоне или планшете в той же домашней сети откройте браузер и перейдите по адресу:',
      codeHeader: 'Веб-адрес в локальной сети',
      noPasswordBeforeStrong:
        'Для максимально простого старта RedBerry работает в локальной сети ',
      noPasswordStrong: 'без запроса пароля',
      noPasswordAfterStrong:
        '. Вы сразу попадёте в двуязычную (EN/DE) панель управления.',
      calloutTitleBeforeCode: 'Если ',
      calloutTitleAfterCode: ' не открывается',
      calloutBodyBeforeCode1: 'Откройте панель роутера, найдите устройство с именем ',
      calloutBodyBetween:
        ' в списке подключённых клиентов и введите его IP-адрес в браузере — например ',
      calloutBodyAfterCode2: '.',
    },
    step5: {
      title: 'Создайте первый сервер Minecraft, запустите и зайдите в игру',
      items: [
        'В панели RedBerry нажмите «Create New Instance» (Создать инстанс).',
        'Задайте название (например, Survival World) и выберите ядро: PaperMC, Purpur, Leaf, Fabric или Vanilla.',
        'Выберите версию Minecraft и объём ОЗУ — RedBerry автоматически выберет Java 21 или Java 25, а RAM Guard подскажет безопасный лимит.',
        'Отметьте согласие с Mojang Minecraft EULA и нажмите «Create».',
        'Нажмите «Start» — RedBerry скачает серверный JAR и сгенерирует мир (первый запуск занимает 1–3 минуты).',
        'Запустите Minecraft Java Edition → Сетевая игра → Добавить сервер и введите redberry.local:25565 (или IP-ВАШЕГО-PI:25565).',
      ],
    },
    step6: {
      title: 'Дополнительно: пароль на панель и OTA-обновления в 1 клик',
      intro:
        'Когда мир уже работает, управлять безопасностью и обновлениями можно прямо из браузера:',
      authStrong: 'Включить вход администратора:',
      authBody:
        ' Перейдите в System → Security, чтобы задать логин и пароль (хеширование Argon2id), если нужно ограничить доступ к панели в сети.',
      otaStrong: 'OTA-обновления в 1 клик:',
      otaBody:
        ' В разделе System → Updates RedBerry проверяет новые релизы и обновляется одним нажатием. Миры, бэкапы и настройки хранятся в /var/lib/redberry отдельно от приложения в /opt/redberry — с автоматическим откатом при сбое проверки.',
    },
    faqHeading: 'Частые вопросы (FAQ)',
    faqSubtitle: 'Ответы об обновлениях, сети, нескольких серверах и игре с друзьями.',
    faqs: [
      {
        question: 'Мои миры Minecraft точно сохранятся при обновлении в 1 клик?',
        answer:
          'Да. RedBerry строго разделяет исполняемые файлы (/opt/redberry) и пользовательские данные (/var/lib/redberry). При OTA-обновлении работающие серверы корректно сохраняются, бинарный файл заменяется атомарно, а проверка состояния тестирует новую версию. При любой ошибке выполняется автоматический откат.',
      },
      {
        question: 'Как узнать IP-адрес Raspberry Pi, если redberry.local не открывается?',
        answer:
          'Некоторые роутеры или сети не пересылают mDNS-запросы (.local) автоматически. Откройте панель управления роутером (обычно 192.168.1.1 или 192.168.0.1) и найдите имя хоста redberry в списке клиентов DHCP. Этот IPv4-адрес можно использовать напрямую в браузере и в Minecraft.',
      },
      {
        question: 'Можно ли запускать несколько серверов Minecraft одновременно?',
        answer:
          'Да! Каждый инстанс работает на своём порту (например, 25565, 25566, 25567) и может использовать своё ядро (PaperMC, Purpur, Leaf, Fabric или Vanilla). Перед запуском RAM Guard проверяет свободную память и системный резерв, чтобы Raspberry Pi не завис.',
      },
      {
        question: 'Как друзья вне моей домашней сети могут подключиться к серверу?',
        answer:
          'По умолчанию RedBerry доступен только в локальной сети. Чтобы подключить друзей через интернет, можно пробросить TCP-порт 25565 на роутере на IP Raspberry Pi или — ещё безопаснее — использовать VPN-туннель, например WireGuard. Никогда не открывайте порт 80 веб-панели в публичный интернет.',
      },
      {
        question: 'Можно ли использовать RedBerry по Wi-Fi вместо Ethernet?',
        answer:
          'Мы настоятельно рекомендуем Ethernet для минимального пинга и отсутствия потерь пакетов. Если всё же нужен Wi-Fi, вы можете указать только данные Wi-Fi в настройках ОС Raspberry Pi Imager перед записью карты.',
      },
    ],
  },
  download: {
    badgePrefix: 'Последний релиз · ',
    heading: 'Скачать RedBerry',
    lead: 'Готовый 64-битный образ SD-карты для Raspberry Pi 4 и Raspberry Pi 5. Размещён напрямую на GitHub Releases — бесплатно, без рекламы и с открытым кодом.',
    cardBadge: 'Рекомендуемая загрузка · ARM64',
    cardDescription:
      'Включает Raspberry Pi OS Lite (64-bit), автоматические среды Java 21 и 25, mDNS (redberry.local), лёгкий Go-бэкенд RedBerry и двуязычную веб-панель EN/DE по стандарту WCAG 2.2 AA.',
    meta: {
      versionLabel: 'Версия:',
      archLabel: 'Архитектура:',
      archValue: '64-bit ARM64 (Pi 4 и Pi 5)',
      formatLabel: 'Формат:',
      formatAfterCode: ' (запись напрямую через Raspberry Pi Imager)',
      licenseLabel: 'Лицензия:',
      licenseValue: 'MIT (Open Source)',
    },
    btnDownloadPrefix: 'Скачать ',
    btnDownloadSuffix: ' на GitHub Releases',
    btnGuide: 'Читать инструкцию',
    otaCalloutTitle: 'Уже используете RedBerry?',
    otaCalloutBeforeStrong: 'Вам ',
    otaCalloutStrong: 'не нужно',
    otaCalloutAfterStrong:
      ' перезаписывать SD-карту! Просто откройте http://redberry.local и обновитесь в разделе System → Updates с помощью OTA-обновлятора в 1 клик. Все миры в /var/lib/redberry сохранятся.',
    shaHeading: 'Проверка целостности (контрольная сумма SHA256)',
    shaIntroBeforeCode: 'Каждый релиз на GitHub содержит файл ',
    shaIntroAfterCode:
      ', чтобы перед записью проверить целостность и подлинность скачанного образа:',
    shaWindows: 'Windows (PowerShell)',
    shaMacos: 'macOS (Терминал)',
    shaLinux: 'Linux (Терминал)',
    changelogHeading: 'Список изменений и OTA-обновления',
    changelogBadgeSuffix: ' · Последний релиз',
    changelogItems: [
      'Поддержка 5 ядер Minecraft прямо в панели: PaperMC, Purpur, Leaf, Fabric и Vanilla.',
      'Автоматический выбор Java 21 или Java 25 в соответствии с выбранной версией Minecraft.',
      'Двуязычная панель управления (английский и немецкий, EN/DE) по стандарту WCAG 2.2 AA со светлой и тёмной темами.',
      'Лёгкий Go-бэкенд (~20 МБ ОЗУ) с SQLite, живой телеметрией (CPU, ОЗУ, температура), WebSocket-консолью и RAM Guard.',
      'Полный редактор server.properties, управление whitelist/ops/bans, резервные копии и опциональная авторизация Argon2id.',
      'Безопасное OTA-обновление в 1 клик с проверкой SHA256 и автоматическим откатом.',
    ],
    btnAllReleases: 'Смотреть все примечания к релизам на GitHub',
  },
};
