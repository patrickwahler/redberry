import { SITE } from '../data/site';
import type { Translations } from './types';

export const pl: Translations = {
  meta: {
    tagline: 'Otwarte oprogramowanie serwera Minecraft na Raspberry Pi',
    keywords:
      'serwer Minecraft Raspberry Pi, Raspberry Pi 5 serwer Minecraft, Raspberry Pi 4 serwer Minecraft, PaperMC Purpur Leaf Fabric Vanilla Raspberry Pi, Java 21 Java 25 ARM64, panel Minecraft self-hosted, obraz Raspberry Pi OS img.xz, RedBerry Minecraft',
    pages: {
      home: {
        title: 'Strona główna',
        description:
          'RedBerry zamienia Twoje Raspberry Pi 4 lub 5 w lekki, otwarty serwer Minecraft z 5 silnikami (PaperMC, Purpur, Leaf, Fabric, Vanilla) i automatyczną Javą 21 & 25 — wgraj, uruchom i graj.',
      },
      guide: {
        title: 'Poradnik instalacji krok po kroku',
        description:
          'Przystępny poradnik RedBerry dla początkujących: wgraj obraz na kartę SD przez Raspberry Pi Imager, otwórz redberry.local, uruchom pierwszy serwer Minecraft i korzystaj z aktualizacji OTA 1 kliknięciem.',
      },
      hardware: {
        title: 'Lista sprzętu',
        description:
          'Zalecany sprzęt do uruchomienia serwera Minecraft RedBerry na Raspberry Pi: Raspberry Pi 4/5, karta microSD A2, oryginalny zasilacz, aktywne chłodzenie i Gigabit Ethernet.',
      },
      download: {
        title: 'Pobierz',
        description: `Pobierz oficjalny obraz RedBerry dla Raspberry Pi (${SITE.imageFilename}) z GitHub Releases — wraz z sumą kontrolną SHA256 i listą zmian.`,
      },
    },
  },
  a11y: {
    skipToMain: 'Przejdź do głównej treści',
    homeAriaLabel: 'Strona główna RedBerry',
    primaryNav: 'Nawigacja główna',
    languageSwitcher: 'Wybór języka',
    themeSwitchToDark: 'Przełącz na ciemny motyw',
    themeSwitchToLight: 'Przełącz na jasny motyw',
    themeLabelDark: 'Ciemny',
    themeLabelLight: 'Jasny',
    menuButton: 'Menu',
    copyButton: 'Kopiuj',
    copiedButton: 'Skopiowano',
    copySuccess: 'Polecenie skopiowane do schowka.',
    copyError: 'Kopiowanie nie powiodło się. Zaznacz i skopiuj tekst ręcznie.',
    heroStatsLabel: 'Najważniejsze zalety',
    previewLabel: 'Przykładowy widok panelu RedBerry',
    osTabsLabel: 'System operacyjny dla Raspberry Pi Imager',
  },
  nav: {
    home: 'Start',
    guide: 'Poradnik',
    hardware: 'Sprzęt',
    download: 'Pobierz',
    github: 'GitHub',
  },
  footer: {
    brandHeading: `${SITE.name} — Otwarty system Minecraft OS`,
    brandSummaryBeforeLicense:
      'Darmowe, lekkie oprogramowanie serwera Minecraft dla Raspberry Pi 4 i 5. Udostępnione na ',
    licenseName: 'licencji MIT',
    brandSummaryAfterLicense: '.',
    docsHeading: 'Dokumentacja',
    docLinks: {
      home: 'Strona główna',
      guide: 'Poradnik instalacji krok po kroku',
      hardware: 'Lista sprzętu',
      download: 'Pobierz obraz',
    },
    communityHeading: 'Open Source i społeczność',
    communityLinks: {
      github: 'Repozytorium GitHub',
      contributing: 'Poradnik dla współtwórców',
      releases: 'Wydania i lista zmian',
      sponsors: 'Wesprzyj projekt',
    },
    bottomLeft: 'RedBerry jest w 100% Open Source (licencja MIT) — bez subskrypcji i paywalli.',
    bottomRight:
      'Minecraft jest znakiem towarowym Mojang AB. Projekt nie jest oficjalnie powiązany z Mojang ani Raspberry Pi.',
  },
  sponsor: {
    badge: '100% Open Source · Licencja MIT',
    heading: 'Darmowy dla każdego — rozwijany otwarcie',
    description:
      'RedBerry jest w pełni otwarte, wolne od reklam i bez paywalli. Jeśli RedBerry oszczędza Twój czas lub napędza serwer Twojej społeczności, możesz wesprzeć projekt gwiazdką na GitHubie, pull requestem lub dobrowolnym wsparciem na sprzęt testowy i hosting.',
    contributeGithub: 'Współtwórz na GitHubie',
    githubSponsors: 'GitHub Sponsors',
    supportKofi: 'Wesprzyj na Ko-fi',
    creatorSite: 'bitekenny.com',
  },
  home: {
    heroBadge: `Open Source · Licencja MIT · Raspberry Pi 4 & 5 · ${SITE.version}`,
    heroTitle: 'Zamień swoje Raspberry Pi w serwer Minecraft — gotowy w 5 minut.',
    heroLeadBeforeCode:
      'RedBerry to lekki, całkowicie darmowy obraz systemu operacyjnego dla Raspberry Pi. Wgraj obraz na kartę SD, podłącz zasilanie i zarządzaj światami PaperMC, Purpur, Leaf, Fabric lub Vanilla prosto z przeglądarki pod adresem ',
    heroLeadAfterCode: '.',
    ctaDownload: `Pobierz obraz (${SITE.version})`,
    ctaGuide: 'Poradnik instalacji krok po kroku',
    stats: [
      { value: '~20 MB', label: 'RAM zużywanego przez backend Go' },
      { value: '5 silników', label: 'Paper, Purpur, Leaf, Fabric, Vanilla' },
      { value: 'Java 21 & 25', label: 'Automatyczny dobór środowiska' },
      { value: 'UI EN / DE', label: 'Dwujęzyczny panel WCAG 2.2 AA' },
    ],
    preview: {
      cpuLabel: 'Obciążenie CPU',
      ramLabel: 'Wolny RAM',
      tempLabel: 'Temperatura',
      instance1Name: 'Rodzinny Survival',
      instance1Meta: 'PaperMC 1.21.4 · Port 25565 · 3,0 GB RAM',
      instance1Status: 'Online · 5/12',
      instance2Name: 'Laboratorium Fabric z modami',
      instance2Meta: 'Fabric 1.21.4 · Port 25566 · 2,0 GB RAM',
      instance2Status: 'Zatrzymany',
    },
    featuresHeading: 'Zaprojektowany dla maksymalnej wydajności na Raspberry Pi',
    featuresSubtitle:
      'Bez ciężkiego stosu webowego, bez narzutu Dockera i bez terminala: RedBerry wyciska maksimum z Twojego Raspberry Pi.',
    features: [
      {
        num: '01',
        title: 'Plug & Play',
        codeBadge: '.img.xz',
        description:
          'Gotowy do wgrania 64-bitowy obraz dla Raspberry Pi. Zapisz go w Raspberry Pi Imager — automatyczna Java 21 i 25, mDNS (redberry.local) oraz demon serwera działają od razu.',
      },
      {
        num: '02',
        title: 'Backend Go ~20 MB RAM',
        description:
          'Pojedynczy statyczny plik binarny Go zużywa minimalną ilość pamięci i niemal zero CPU w spoczynku, zostawiając jak najwięcej RAM-u dla światów Minecrafta.',
      },
      {
        num: '03',
        title: 'Wiele instancji i RAM Guard',
        description:
          'Uruchamiaj wiele serwerów Minecraft równolegle na osobnych portach. Wbudowany RAM Guard zapobiega przeciążeniu pamięci, dbając o stabilność Pi.',
      },
      {
        num: '04',
        title: '5 silników i auto Java 21/25',
        description:
          'Instaluj PaperMC, Purpur, Leaf, Fabric lub oficjalną Vanillę prosto z przeglądarki. RedBerry automatycznie dobiera Javę 21 lub Javę 25 do wersji Minecrafta.',
      },
      {
        num: '05',
        title: 'Aktualizacje OTA 1 kliknięciem',
        description:
          'Aktualizuj RedBerry bezpośrednio w panelu WWW. Pliki aplikacji (/opt/redberry) i światy (/var/lib/redberry) są ściśle rozdzielone, z weryfikacją SHA256 i automatycznym wycofaniem w razie błędu.',
      },
      {
        num: '06',
        title: 'Dwujęzyczny EN/DE i WCAG 2.2 AA',
        description:
          'Panel administracyjny dostępny jest po angielsku i niemiecku, oferuje wysokokontrastowy tryb jasny i ciemny, pełną obsługę klawiaturą i responsywny układ.',
      },
    ],
    quickstartHeading: 'Od pustej karty SD do gry w 3 krokach',
    quickstartSubtitle: 'Nie potrzebujesz znajomości Linuksa ani wpisywania komend w terminalu.',
    quickstartSteps: [
      {
        num: '1',
        title: 'Wgraj obraz',
        description: `Pobierz ${SITE.imageFilename} i zapisz go na karcie microSD za pomocą oficjalnego programu Raspberry Pi Imager.`,
      },
      {
        num: '2',
        title: 'Podłącz i uruchom',
        description:
          'Włóż kartę microSD, podłącz kabel Ethernet i zasilacz USB-C, a następnie odczekaj 1–2 minuty na pierwsze uruchomienie.',
      },
      {
        num: '3',
        title: 'Utwórz i graj',
        description:
          'Otwórz http://redberry.local, wybierz jeden z 5 silników (PaperMC, Purpur, Leaf, Fabric lub Vanilla), zaakceptuj licencję EULA i dołącz w Minecraft.',
      },
    ],
    quickstartCta: 'Przeczytaj pełny poradnik krok po kroku',
    hardwareHeading: 'Czego potrzebujesz: lista sprzętu',
    hardwareSubtitle:
      'Do stabilnej pracy 24/7 bez ryzyka uszkodzenia świata zalecamy te pięć elementów. Na stronie sprzętowej znajdziesz porównanie Pi 4 i Pi 5.',
    hardwareCta: 'Zobacz pełną listę sprzętu i rekomendacje',
  },
  hardware: {
    badge: 'Zalecany sprzęt · Raspberry Pi 4 & 5',
    heading: 'Lista sprzętu dla Twojego serwera Minecraft',
    lead: 'RedBerry działa na każdym 64-bitowym Raspberry Pi 4 lub Raspberry Pi 5. Połączenie płytki z pewnym zasilaczem, aktywnym chłodzeniem i szybką kartą microSD A2 zapewnia szybką i stabilną pracę 24/7.',
    checklistHeading: '5 kluczowych komponentów',
    disclosureStrong: 'Informacja o przejrzystości:',
    disclosureBeforeStar: ' Linki oznaczone symbolem ',
    disclosureAfterStar:
      ' to linki partnerskie do polecanego sprzętu bez żadnych dodatkowych kosztów dla Ciebie. Samo RedBerry jest zawsze w 100% darmowe i otwarte.',
    comparisonHeading: 'Które Raspberry Pi pasuje do Twojej grupy graczy?',
    comparisonSubtitleBefore:
      'Typowe wytyczne dla nowoczesnych wersji Minecrafta (1.21+) na PaperMC, Purpur lub Leaf przy zbalansowanym zasięgu widzenia (',
    comparisonSubtitleBetween: ' do ',
    comparisonSubtitleAfter: ').',
    tableCaption: 'Porównanie wydajności obsługiwanych modeli Raspberry Pi dla RedBerry',
    tableHeaders: {
      model: 'Model',
      players: 'Zalecana liczba graczy',
      instances: 'Jednoczesne instancje',
      power: 'Typowy pobór mocy',
      summary: 'Podsumowanie',
    },
    comparisonRows: [
      {
        model: 'Raspberry Pi 4 (4 GB)',
        players: '4–8 graczy',
        instances: '1 instancja (do ~2,8 GB RAM)',
        power: '~4–6 W',
        summary: 'Świetny start dla małej grupy znajomych',
      },
      {
        model: 'Raspberry Pi 4 (8 GB)',
        players: '6–12 graczy',
        instances: '1–2 instancje',
        power: '~5–7 W',
        summary: 'Dodatkowy zapas na kopie zapasowe i drugi świat',
      },
      {
        model: 'Raspberry Pi 5 (4 GB)',
        players: '6–12 graczy',
        instances: '1 instancja (do ~2,8 GB RAM)',
        power: '~5–9 W',
        summary: 'Znacznie szybsze generowanie chunków i zapisywanie świata',
      },
      {
        model: 'Raspberry Pi 5 (8 GB)',
        players: '10–20+ graczy',
        instances: '2–3 jednoczesne instancje',
        power: '~6–10 W',
        summary: 'Najlepszy wybór dla maksymalnej płynności',
      },
    ],
    ctaDownload: 'Pobierz obraz RedBerry',
    ctaGuide: 'Przejdź do poradnika instalacji',
    items: [
      {
        id: 'raspberry-pi',
        title: 'Raspberry Pi 5 (8 GB) lub Pi 4 (4–8 GB)',
        category: 'Zalecany sprzęt',
        badge: 'Komputer',
        summary:
          'Raspberry Pi 5 z 8 GB RAM zapewnia najwyższą wydajność generowania chunków i pozwala uruchamiać kilka instancji Minecraft jednocześnie. Raspberry Pi 4 (4 GB lub 8 GB) świetnie sprawdzi się w mniejszych grupach.',
        specs: [
          '4 GB RAM: idealne dla 1 serwera i 4–8 graczy',
          '8 GB RAM: idealne dla 8–20+ graczy lub hostingu wielu instancji',
          '64-bitowy procesor ARMv8 (oficjalne wsparcie Raspberry Pi 4 i Pi 5)',
        ],
        affiliateLabel: 'Zobacz Raspberry Pi 5 (8 GB) *',
      },
      {
        id: 'microsd',
        title: 'Karta microSD (32 GB+ klasy A2)',
        category: 'Zalecany sprzęt',
        badge: 'Pamięć',
        summary:
          'Minecraft stale zapisuje chunki i kopie zapasowe. Szybka karta klasy A2 (np. SanDisk Extreme lub Samsung PRO Plus) zapobiega lagom przy zapisie i działa znacznie dłużej.',
        specs: [
          'Minimum 32 GB (zalecane 64 GB przy częstych kopiach zapasowych)',
          'Klasa wydajności aplikacji A2 oraz UHS-I U3 / V30',
          'Wysoka trwałość markowej karty dla bezpieczeństwa światów',
        ],
        affiliateLabel: 'Zobacz SanDisk Extreme 64 GB A2 *',
      },
      {
        id: 'power-supply',
        title: 'Oficjalny zasilacz USB-C (27 W Pi 5 / 15 W Pi 4)',
        category: 'Zalecany sprzęt',
        badge: 'Zasilanie',
        summary:
          'Ładowarki do telefonów często tracą napięcie pod obciążeniem. Oficjalny zasilacz Raspberry Pi chroni serwer przed niespodziewanymi restartami i uszkodzeniem światów.',
        specs: [
          'Raspberry Pi 5: oficjalny zasilacz USB-C PD 27 W (5 V / 5 A)',
          'Raspberry Pi 4: oficjalny zasilacz USB-C 15 W (5,1 V / 3 A)',
          'Zaprojektowany do stabilnej pracy ciągłej 24/7',
        ],
        affiliateLabel: 'Zobacz zestaw startowy Pi 5 (z zasilaczem i chłodzeniem) *',
      },
      {
        id: 'cooling',
        title: 'Aktywne chłodzenie i obudowa (Active Cooler)',
        category: 'Zalecany sprzęt',
        badge: 'Chłodzenie',
        summary:
          'Generowanie nowych chunków mocno obciąża procesor. Aktywne chłodzenie zapobiega throttlingowi termicznemu i utrzymuje stabilne 20 TPS.',
        specs: [
          'Pi 5: oficjalny Raspberry Pi Active Cooler lub wentylowana obudowa',
          'Pi 4: aluminiowa obudowa radiatorowa lub obudowa z wentylatorem',
          'RedBerry pokazuje temperaturę CPU na żywo w panelu',
        ],
        affiliateLabel: 'Zobacz zestaw Pi 5 4 GB (z obudową i chłodzeniem) *',
      },
      {
        id: 'ethernet',
        title: 'Kabel Gigabit Ethernet (Cat 6)',
        category: 'Zalecany sprzęt',
        badge: 'Sieć',
        summary:
          'Bezpośrednie podłączenie do routera zapewnia najniższy ping, brak utraty pakietów i natychmiastowy dostęp pod http://redberry.local bez konfiguracji Wi-Fi.',
        specs: [
          'Kabel sieciowy Cat 6 lub Cat 6a (1–3 metry zależnie od ustawienia routera)',
          'Plug & Play: DHCP i mDNS działają automatycznie od pierwszego uruchomienia',
          'Stabilniejsze opóźnienia niż przez Wi-Fi dla wszystkich graczy',
        ],
        affiliateLabel: 'Przeczytaj wskazówki sieciowe',
      },
    ],
  },
  guide: {
    badge: 'Czas instalacji: ~5–10 minut · Bez znajomości Linuksa',
    heading: 'Poradnik instalacji krok po kroku',
    lead: 'Sześć prostych kroków od czystej karty microSD do działającego serwera Minecraft na Twoim Raspberry Pi 4 lub Raspberry Pi 5.',
    stepsHeading: 'Instalacja w 6 krokach',
    step1: {
      titleBeforeCode: 'Pobierz obraz RedBerry (',
      titleAfterCode: ')',
      bodyBeforeLink: `Pobierz najnowszy plik obrazu RedBerry ${SITE.imageFilename} z naszej `,
      bodyLinkText: 'strony Pobierz',
      bodyAfterLink: ' lub bezpośrednio z GitHub Releases.',
      calloutTitle: 'Wskazówka: nie rozpakowuj archiwum',
      calloutBodyBeforeStrong: 'Nie musisz ',
      calloutStrong: 'wcześniej rozpakowywać',
      calloutBodyAfterStrong:
        ' pliku .img.xz. Raspberry Pi Imager odczytuje skompresowane obrazy .img.xz bezpośrednio.',
      btnDownload: 'Przejdź do strony Pobierz',
      btnImager: 'Pobierz Raspberry Pi Imager',
    },
    step2: {
      title: 'Wgraj obraz na kartę microSD za pomocą Raspberry Pi Imager',
      introBeforeStrong:
        'Włóż kartę microSD (32 GB lub większą) do komputera i uruchom oficjalny program ',
      introStrong: 'Raspberry Pi Imager',
      introAfterStrong: '. Wybierz swój system operacyjny poniżej:',
      tabs: {
        windows: 'Windows',
        macos: 'macOS',
        linux: 'Linux',
      },
      windowsSteps: [
        'Uruchom pobrany instalator .exe programu Raspberry Pi Imager i otwórz aplikację.',
        'W polu Urządzenie Raspberry Pi wybierz Raspberry Pi 5 lub Raspberry Pi 4.',
        'Kliknij Wybierz system operacyjny, przewiń na sam dół i wybierz Użyj własnego obrazu.',
        `Wskaż pobrany plik ${SITE.imageFilename} z folderu Pobrane.`,
        'Kliknij Wybierz pamięć masową i wskaż swoją kartę microSD (wszystkie dotychczasowe dane zostaną usunięte).',
        'Kliknij Dalej. Gdy program zapyta o ustawienia personalizacji systemu, wybierz Nie — RedBerry jest już wstępnie skonfigurowane.',
        'Poczekaj na zakończenie zapisu i weryfikacji, a następnie bezpiecznie wysuń kartę.',
      ],
      macosSteps: [
        'Otwórz plik .dmg Raspberry Pi Imager, przeciągnij aplikację do folderu Aplikacje i uruchom ją.',
        'Wybierz model swojego Raspberry Pi (Pi 5 lub Pi 4).',
        `Kliknij Wybierz system → przewiń na dół → Użyj własnego obrazu i wskaż ${SITE.imageFilename}.`,
        'Kliknij Wybierz pamięć masową i wybierz kartę microSD.',
        'Kliknij Dalej i wybierz Nie przy personalizacji systemu (ręczna konfiguracja SSH nie jest potrzebna).',
        'Wpisz hasło administratora macOS, jeśli pojawi się prośba o uprawnienia do zapisu dysku.',
        'Po zakończeniu zapisu macOS automatycznie odmontuje kartę i będziesz mógł ją wyjąć.',
      ],
      linuxSteps: [
        'Zainstaluj Raspberry Pi Imager przez menedżer pakietów (np. sudo apt install rpi-imager lub Flatpak) i uruchom rpi-imager.',
        'Wybierz model swojego Raspberry Pi (Pi 5 lub Pi 4).',
        `Wybierz Wybierz system → Użyj własnego obrazu → ${SITE.imageFilename}.`,
        'Wybierz swoją kartę microSD w polu Wybierz pamięć masową.',
        'Kliknij Dalej i wybierz Nie przy personalizacji — RedBerry automatycznie konfiguruje sieć, mDNS i usługi.',
        'Poczekaj na zakończenie weryfikacji i wyjmij kartę microSD.',
      ],
      calloutTitle: 'Bez ręcznego SSH',
      calloutBody:
        'Nie musisz włączać SSH ani tworzyć użytkownika Linuksa w Raspberry Pi Imager. RedBerry uruchamia się od razu jako gotowe urządzenie serwerowe z panelem WWW.',
    },
    step3: {
      title: 'Włóż kartę SD, podłącz kable i odczekaj 1–2 minuty',
      items: [
        'Włóż zapisaną kartę microSD do Raspberry Pi.',
        'Podłącz Raspberry Pi do routera lub switcha kablem Ethernet.',
        'Na końcu podłącz oficjalny zasilacz USB-C. Raspberry Pi uruchomi się automatycznie.',
        'Przy pierwszym starcie odczekaj 1–2 minuty: RedBerry automatycznie rozszerzy system plików na całą pojemność karty microSD i uruchomi usługę.',
      ],
    },
    step4: {
      titleBeforeCode: 'Otwórz ',
      titleAfterCode: ' w przeglądarce',
      intro:
        'Na dowolnym komputerze, telefonie lub tablecie w tej samej sieci domowej otwórz przeglądarkę i przejdź pod adres:',
      codeHeader: 'Adres WWW w sieci lokalnej',
      noPasswordBeforeStrong:
        'Aby konfiguracja była maksymalnie prosta, RedBerry uruchamia się w sieci lokalnej ',
      noPasswordStrong: 'bez pytania o hasło',
      noPasswordAfterStrong:
        '. Od razu trafisz do dwujęzycznego (EN/DE) panelu administracyjnego.',
      calloutTitleBeforeCode: 'Jeśli ',
      calloutTitleAfterCode: ' się nie ładuje',
      calloutBodyBeforeCode1:
        'Otwórz panel administracyjny routera, znajdź urządzenie o nazwie ',
      calloutBodyBetween:
        ' na liście podłączonych urządzeń i wpisz jego adres IP w przeglądarce — na przykład ',
      calloutBodyAfterCode2: '.',
    },
    step5: {
      title: 'Utwórz pierwszą instancję Minecraft, uruchom i dołącz',
      items: [
        'W panelu RedBerry kliknij Create New Instance (Utwórz nową instancję).',
        'Nadaj serwerowi nazwę (np. Świat Survival) i wybierz silnik: PaperMC, Purpur, Leaf, Fabric lub Vanilla.',
        'Wybierz wersję Minecrafta oraz przydział RAM — RedBerry automatycznie dobierze Javę 21 lub Javę 25, a RAM Guard zasugeruje bezpieczny limit.',
        'Zaznacz akceptację licencji EULA Mojang i kliknij Create.',
        'Kliknij Start — RedBerry pobierze plik JAR serwera i wygeneruje świat (pierwsze uruchomienie trwa 1–3 minuty).',
        'Uruchom Minecraft Java Edition → Tryb wieloosobowy → Dodaj serwer i wpisz redberry.local:25565 (lub IP-TWOJEGO-PI:25565) jako adres serwera.',
      ],
    },
    step6: {
      title: 'Opcjonalnie: włącz hasło i aktualizacje OTA 1 kliknięciem',
      intro:
        'Gdy Twój świat już działa, możesz zarządzać bezpieczeństwem i aktualizacjami prosto w przeglądarce:',
      authStrong: 'Włącz logowanie administratora:',
      authBody:
        ' Przejdź do System → Security, aby ustawić login i hasło (hashowane Argon2id), jeśli chcesz ograniczyć dostęp do panelu w swojej sieci.',
      otaStrong: 'Aktualizacje OTA 1 kliknięciem:',
      otaBody:
        ' W zakładce System → Updates RedBerry sprawdza nowe wydania i aktualizuje się jednym kliknięciem. Twoje światy, kopie zapasowe i konfiguracje znajdują się wyłącznie w /var/lib/redberry, oddzielone od aplikacji w /opt/redberry — z automatycznym wycofaniem w razie niepowodzenia testu stanu.',
    },
    faqHeading: 'Najczęściej zadawane pytania (FAQ)',
    faqSubtitle:
      'Odpowiedzi dotyczące aktualizacji, sieci, wielu instancji i gry ze znajomymi.',
    faqs: [
      {
        question: 'Czy moje światy Minecraft na pewno przetrwają aktualizację 1 kliknięciem?',
        answer:
          'Tak. RedBerry ściśle oddziela pliki binarne aplikacji (/opt/redberry) od danych użytkownika (/var/lib/redberry). Podczas aktualizacji OTA działające serwery są bezpiecznie zapisywane, plik binarny jest atomowo podmieniany, a test stanu weryfikuje nową wersję. Jeśli cokolwiek pójdzie nie tak, RedBerry automatycznie wraca do poprzedniej wersji.',
      },
      {
        question: 'Jak znaleźć adres IP Raspberry Pi, jeśli redberry.local nie działa?',
        answer:
          'Niektóre routery lub sieci nie przekazują automatycznie zapytań mDNS (.local). Otwórz panel routera (zwykle 192.168.1.1 lub 192.168.0.1) i znajdź nazwę hosta redberry na liście klientów DHCP. Tego adresu IPv4 możesz użyć bezpośrednio w przeglądarce i w Minecraft.',
      },
      {
        question: 'Czy mogę uruchomić kilka serwerów Minecraft jednocześnie?',
        answer:
          'Tak! Każda instancja działa na osobnym porcie (np. 25565, 25566, 25567) i może korzystać z innego silnika (PaperMC, Purpur, Leaf, Fabric lub Vanilla). Przed startem instancji wbudowany RAM Guard sprawdza wolną pamięć oraz rezerwę systemową, aby Raspberry Pi nigdy nie zabrakło RAM-u.',
      },
      {
        question: 'Jak znajomi spoza mojej sieci domowej mogą dołączyć do serwera?',
        answer:
          'Domyślnie RedBerry jest dostępne tylko w sieci lokalnej. Aby znajomi mogli łączyć się przez internet, przekieruj port TCP 25565 na routerze na adres IP Raspberry Pi lub — jeszcze bezpieczniej — użyj tunelu VPN, np. WireGuard. Nigdy nie wystawiaj portu 80 panelu administracyjnego bezpośrednio do publicznego internetu.',
      },
      {
        question: 'Czy mogę używać RedBerry przez Wi-Fi zamiast Ethernetu?',
        answer:
          'Zdecydowanie zalecamy Ethernet dla najniższego pingu i braku utraty pakietów. Jeśli mimo to wolisz Wi-Fi, możesz skonfigurować wyłącznie dane sieci Wi-Fi w menu personalizacji systemu w Raspberry Pi Imager przed wgraniem obrazu.',
      },
    ],
  },
  download: {
    badgePrefix: 'Najnowsze wydanie · ',
    heading: 'Pobierz RedBerry',
    lead: 'Gotowy do wgrania 64-bitowy obraz na kartę SD dla Raspberry Pi 4 i Raspberry Pi 5. Hostowany bezpośrednio w GitHub Releases — darmowy, bez reklam i open source.',
    cardBadge: 'Zalecane pobieranie · ARM64',
    cardDescription:
      'Zawiera Raspberry Pi OS Lite (64-bit), automatyczne środowiska Java 21 i 25, mDNS (redberry.local), lekki backend RedBerry w Go oraz dwujęzyczny panel WWW EN/DE zgodny z WCAG 2.2 AA.',
    meta: {
      versionLabel: 'Wersja:',
      archLabel: 'Architektura:',
      archValue: '64-bit ARM64 (Pi 4 & Pi 5)',
      formatLabel: 'Format:',
      formatAfterCode: ' (wgraj bezpośrednio przez Raspberry Pi Imager)',
      licenseLabel: 'Licencja:',
      licenseValue: 'MIT (Open Source)',
    },
    btnDownloadPrefix: 'Pobierz ',
    btnDownloadSuffix: ' z GitHub Releases',
    btnGuide: 'Przeczytaj poradnik instalacji',
    otaCalloutTitle: 'Korzystasz już z RedBerry?',
    otaCalloutBeforeStrong: 'Nie musisz ',
    otaCalloutStrong: 'ponownie wgrywać',
    otaCalloutAfterStrong:
      ' karty SD! Po prostu otwórz http://redberry.local i zaktualizuj system w zakładce System → Updates za pomocą aktualizacji OTA 1 kliknięciem. Wszystkie światy w /var/lib/redberry pozostaną nienaruszone.',
    shaHeading: 'Sprawdź integralność (suma kontrolna SHA256)',
    shaIntroBeforeCode: 'Każde wydanie na GitHubie zawiera plik ',
    shaIntroAfterCode:
      ', dzięki któremu przed wgraniem sprawdzisz, czy pobrany plik jest kompletny i niezmodyfikowany:',
    shaWindows: 'Windows (PowerShell)',
    shaMacos: 'macOS (Terminal)',
    shaLinux: 'Linux (Terminal)',
    changelogHeading: 'Lista zmian i aktualizacje OTA',
    changelogBadgeSuffix: ' · Najnowsze wydanie',
    changelogItems: [
      '5 silników serwera Minecraft obsługiwanych prosto w panelu: PaperMC, Purpur, Leaf, Fabric i Vanilla.',
      'Automatyczny dobór środowiska Java 21 lub Java 25 dopasowany do wybranej wersji Minecrafta.',
      'Dwujęzyczny panel administracyjny angielsko-niemiecki (EN/DE) zgodny z WCAG 2.2 AA z trybem jasnym i ciemnym.',
      'Lekki backend Go (~20 MB RAM) z SQLite, telemetrią na żywo (CPU, RAM, temperatura), konsolą WebSocket i RAM Guard.',
      'Pełny edytor server.properties, zarządzanie whitelist/ops/bans, harmonogram kopii zapasowych i opcjonalne logowanie Argon2id.',
      'Bezpieczny dla danych aktualizator OTA 1 kliknięciem z weryfikacją sumy SHA256 i automatycznym wycofaniem zmian.',
    ],
    btnAllReleases: 'Zobacz wszystkie notatki wydań na GitHubie',
  },
};
