import type { HelpContent } from './types';

export const helpPl: HelpContent = {
  articles: {
    gamemode: {
      title: 'Zmiana z Survival na Creative (i odwrotnie)',
      summary:
        'W Minecraft zmiana „gamemode” w Ustawieniach Serwera domyślnie dotyczy tylko nowych graczy. Gracze, którzy już wcześniej dołączyli, zachowują zapisany tryb.',
      bullets: [
        'Natychmiast podczas działania (bez restartu): w zakładce „Konsola i Status” wpisz „gamemode creative <Gracz>” (lub „gamemode creative @a” dla wszystkich online).',
        'Na stałe dla wszystkich przy wejściu: w „Ustawieniach Serwera” ustaw „gamemode” na „creative” ORAZ włącz „force-gamemode”, a następnie zapisz i zrestartuj serwer.',
        'Zmiana na czacie w grze: dodaj się w „Gracze i Listy → Operatorzy (ops)”, aby móc używać „/gamemode creative” lub „/gamemode survival” w grze.',
      ],
    },
    'whitelist-ops': {
      title: 'Zarządzanie Białą listą (Whitelist), Operatorami (OP) i Banami',
      summary:
        'Nowe instancje RedBerry startują z wyłączoną białą listą, dzięki czemu znajomi w sieci lokalnej mogą od razu dołączyć.',
      bullets: [
        'Przełączanie białej listy na żywo: w „Gracze i Listy → Biała lista” zaznacz u góry „Włącz białą listę”. Na działającym serwerze zadziała natychmiast bez restartu.',
        'Operatorzy (OP): poziom 4 daje pełne prawa admina (w tym /stop i /op). Poziom 2 wystarcza do /gamemode, /tp i /give.',
        'Zbanowani gracze i IP: zapisywane w banned-players.json i banned-ips.json. Możesz też wpisać „ban <Gracz>” lub „pardon <Gracz>” w konsoli.',
      ],
    },
    'seed-reset': {
      title: 'Zmiana ziarna świata (Seed) lub wygenerowanie nowego świata',
      summary:
        'Minecraft odczytuje ziarno (level-seed) wyłącznie podczas pierwszego tworzenia nowego folderu świata.',
      bullets: [
        'Aby zastosować nowe ziarno lub wygenerować czysty świat: wpisz „level-seed” w „Ustawieniach Serwera” i zmień „level-name” z „world” np. na „world2”.',
        'Zapisz ustawienia i zrestartuj serwer — Minecraft od razu wygeneruje nowy świat w tym folderze.',
        'Poprzedni folder świata pozostaje nietknięty na dysku, więc zawsze możesz do niego wrócić.',
      ],
    },
    'engines-bedrock': {
      title: 'Jaki silnik serwera wybrać na Raspberry Pi? (w tym Bedrock / GeyserMC)',
      summary:
        'Na Raspberry Pi liczą się niskie zużycie RAM i wysoka wydajność pojedynczego rdzenia — najlepsze są Paper, Purpur, Leaf i Fabric.',
      bullets: [
        'PaperMC, Purpur i Leaf: najlepszy wybór dla prawie każdego serwera na Raspberry Pi. Niskie zużycie RAM/CPU, 100% zgodności ze zwykłym klientem Vanilla i pełne wsparcie pluginów.',
        'Fabric: świetny do lekkich modów wydajnościowych po stronie serwera (np. Lithium lub FerriteCore). Ciężkie paczki Forge/NeoForge zwykle przekraczają RAM Raspberry Pi.',
        'Gracze Bedrock (konsola, telefon, tablet): uruchom serwer Paper lub Purpur i dodaj plugin GeyserMC (z Floodgate), aby gracze Bedrock i Java grali razem.',
        'Dlaczego nie Folia na Raspberry Pi? Folia opłaca się dopiero na dużych hostach z 16+ rdzeniami CPU i traci zgodność z większością pluginów.',
      ],
    },
    performance: {
      title: 'Optymalizacja wydajności i obciążenia CPU na Raspberry Pi',
      summary:
        'Wysokie obciążenie CPU podczas odkrywania nowych chunków jest na Raspberry Pi normalne — kilka ustawień sprawia, że serwer działa znacznie płynniej i chłodniej.',
      bullets: [
        'Wybieraj PaperMC zamiast Vanilla: PaperMC działa ze zwykłymi klientami Minecraft, a zmniejsza obciążenie CPU na Raspberry Pi nawet 2–3×.',
        'Zasięg widzenia i symulacji: „view-distance = 8” i „simulation-distance = 6” ograniczają aktywne chunki o ~60% przy minimalnej różnicy wizualnej.',
        'Oszczędzaj kartę microSD: „sync-chunk-writes = false” eliminuje mikroprzycięcia I/O podczas zapisu świata.',
        'Kontroluj temperaturę CPU: powyżej 80 °C Raspberry Pi obniża taktowanie — aktywne chłodzenie zwykle utrzymuje ją poniżej 55 °C.',
      ],
    },
    'multi-instance': {
      title: 'Wiele instancji jednocześnie i RAM-Guard',
      summary:
        'Możesz utworzyć wiele światów Minecraft i uruchamiać kilka z nich równocześnie na różnych portach.',
      bullets: [
        'Automatyczne porty: RedBerry automatycznie przydziela wolne porty (25565, 25566, 25567 …). Gracze łączą się przez „redberry.local:25566” lub „<IP-Pi>:25566”.',
        'RAM-Guard: przed startem instancji RedBerry sprawdza wolną pamięć plus bufor bezpieczeństwa dla Linuxa (domyślnie 512 MB, do zmiany w Ustawieniach).',
        'Gdy brakuje pamięci, okno dialogowe pozwala od razu zatrzymać inną działającą instancję.',
      ],
    },
    network: {
      title: 'Łączenie ze znajomymi (LAN i Internet)',
      summary:
        'W domowej sieci Wi-Fi/LAN adres „redberry.local:25565” lub lokalny adres IP Twojego Pi działa od razu.',
      bullets: [
        'Gra przez Internet: ustaw przekierowanie portu (TCP) w routerze wyłącznie dla portu Minecraft (np. 25565 → IP Raspberry Pi).',
        'Zasada bezpieczeństwa: nigdy nie wystawiaj portu 80 panelu admina RedBerry bezpośrednio do Internetu!',
        'Włącz ochronę hasłem w „Ustawienia i Aktualizacje”, jeśli z Twojej sieci korzystają inne osoby.',
      ],
    },
    'java-backups': {
      title: 'Wersje Java (21 i 25) oraz Kopie zapasowe świata',
      summary:
        'RedBerry automatycznie dobiera właściwe środowisko Java i oferuje wbudowane kopie zapasowe dla każdej instancji.',
      bullets: [
        'Automatyczna Java 25: Minecraft 26.x wymaga Javy 25, a 1.21.x działa na Javie 21. Jeśli brakuje Javy 25 na Pi, RedBerry automatycznie pobierze Eclipse Temurin 25 (ARM64) przy pierwszym uruchomieniu.',
        'Kopie zapasowe: w zakładce „Kopie zapasowe” możesz w dowolnej chwili utworzyć skompresowane archiwum .tar.gz świata i konfiguracji.',
        'Przywracanie: zawsze zatrzymaj instancję przed przywróceniem kopii, aby uniknąć uszkodzenia plików.',
      ],
    },
    'ota-auth': {
      title: 'Aktualizacje 1 kliknięciem (OTA) i Zapomniane hasło',
      summary:
        'Nigdy nie musisz ponownie wgrywać systemu na kartę SD przy aktualizacjach RedBerry — pliki programu i Twoje dane są ściśle rozdzielone.',
      bullets: [
        'Bezpieczne aktualizacje: pliki binarne RedBerry znajdują się w /opt/redberry, natomiast światy, ustawienia i kopie w /var/lib/redberry i nigdy nie są nadpisywane.',
        'Automatyczny rollback: jeśli nowa wersja nie przejdzie testu po restarcie, watchdog automatycznie przywróci poprzednią.',
        'Zapomniałeś hasła administratora? Połącz się przez SSH z Pi i uruchom „sudo -u redberry /opt/redberry/redberry --data-dir /var/lib/redberry --reset-auth”.',
      ],
    },
  },
  commands: {
    'gamemode-creative': 'Natychmiast przełącza gracza w tryb Kreatywny',
    'gamemode-survival': 'Przełącza wszystkich graczy online w tryb Przetrwania',
    op: 'Nadaje graczowi uprawnienia operatora (admina)',
    'whitelist-toggle': 'Włącza lub wyłącza białą listę na żywo',
    'whitelist-add': 'Dodaje gracza do białej listy na żywo',
    'time-day': 'Ustawia porę dnia na poranek / dzień',
    'weather-clear': 'Natychmiast usuwa deszcz lub burzę',
    difficulty: 'Zmienia poziom trudności podczas działania serwera',
    'save-all': 'Natychmiast zapisuje świat na dysk',
  },
};
