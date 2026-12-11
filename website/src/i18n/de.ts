import { SITE } from '../data/site';
import type { Translations } from './types';

export const de: Translations = {
  meta: {
    tagline: 'Open-Source Raspberry-Pi-Minecraft-Server-Software',
    keywords:
      'Minecraft Server Raspberry Pi, Raspberry Pi 5 Minecraft Server, Raspberry Pi 4 Minecraft Server, PaperMC Purpur Leaf Fabric Vanilla Raspberry Pi, Java 21 Java 25 ARM64, Self-Hosted Minecraft Panel, Raspberry Pi OS Image img.xz, RedBerry Minecraft',
    pages: {
      home: {
        title: 'Startseite',
        description:
          'RedBerry verwandelt deinen Raspberry Pi 4 oder 5 in einen schlanken Open-Source-Minecraft-Server mit 5 Engines (PaperMC, Purpur, Leaf, Fabric, Vanilla) und Auto-Java 21 & 25.',
      },
      guide: {
        title: 'Schritt-für-Schritt-Anleitung',
        description:
          'Einsteigerfreundliche RedBerry-Anleitung: SD-Karte mit dem Raspberry Pi Imager flashen, redberry.local öffnen, ersten Minecraft-Server starten und 1-Klick-OTA-Updates nutzen.',
      },
      hardware: {
        title: 'Hardware-Checkliste',
        description:
          'Empfohlene Hardware für deinen RedBerry Raspberry-Pi-Minecraft-Server: Raspberry Pi 4/5, A2-microSD-Karte, offizielles Netzteil, aktive Kühlung und Gigabit-Ethernet.',
      },
      download: {
        title: 'Download',
        description: `Lade das offizielle RedBerry-Raspberry-Pi-Image (${SITE.imageFilename}) direkt über GitHub Releases herunter — inklusive SHA256-Prüfung und Changelog.`,
      },
    },
  },
  a11y: {
    skipToMain: 'Zum Hauptinhalt springen',
    homeAriaLabel: 'RedBerry Startseite',
    primaryNav: 'Hauptnavigation',
    languageSwitcher: 'Sprachauswahl',
    themeSwitchToDark: 'Zum dunklen Design wechseln',
    themeSwitchToLight: 'Zum hellen Design wechseln',
    themeLabelDark: 'Dunkel',
    themeLabelLight: 'Hell',
    menuButton: 'Menü',
    copyButton: 'Kopieren',
    copiedButton: 'Kopiert',
    copySuccess: 'Befehl in die Zwischenablage kopiert.',
    copyError: 'Kopieren fehlgeschlagen. Bitte markiere und kopiere den Text manuell.',
    heroStatsLabel: 'Wichtigste Eckdaten',
    previewLabel: 'Beispielansicht des RedBerry-Dashboards',
    osTabsLabel: 'Betriebssystem für den Raspberry Pi Imager',
  },
  nav: {
    home: 'Start',
    guide: 'Anleitung',
    hardware: 'Hardware',
    download: 'Download',
    github: 'GitHub',
  },
  footer: {
    brandHeading: `${SITE.name} — Open-Source-Minecraft-OS`,
    brandSummaryBeforeLicense:
      'Kostenlose, leichtgewichtige Minecraft-Server-Software für Raspberry Pi 4 & 5. Veröffentlicht unter der ',
    licenseName: 'MIT-Lizenz',
    brandSummaryAfterLicense: '.',
    docsHeading: 'Dokumentation',
    docLinks: {
      home: 'Startseite',
      guide: 'Schritt-für-Schritt-Anleitung',
      hardware: 'Hardware-Checkliste',
      download: 'Image herunterladen',
    },
    communityHeading: 'Open Source & Community',
    communityLinks: {
      github: 'GitHub-Repository',
      contributing: 'Mitwirken (Contributing)',
      releases: 'Releases & Changelog',
      sponsors: 'Projekt unterstützen',
    },
    bottomLeft: 'RedBerry ist 100 % Open Source (MIT-Lizenz) — ohne Abo, ohne Paywall.',
    bottomRight:
      'Minecraft ist eine Marke von Mojang AB. Keine offizielle Verbindung zu Mojang oder Raspberry Pi.',
  },
  sponsor: {
    badge: '100 % Open Source · MIT-Lizenz',
    heading: 'Kostenlos für alle — offen entwickelt',
    description:
      'RedBerry ist vollständig Open Source, werbefrei und ohne Paywalls. Wenn dir RedBerry Zeit spart oder deine Community antreibt, kannst du das Projekt mit einem GitHub-Stern, einem Pull Request oder einer freiwilligen Spende für Testhardware und Hosting unterstützen.',
    contributeGithub: 'Auf GitHub mitwirken',
    githubSponsors: 'GitHub Sponsors',
    supportKofi: 'Auf Ko-fi unterstützen',
    creatorSite: 'bitekenny.com',
  },
  home: {
    heroBadge: `Open Source · MIT-Lizenz · Raspberry Pi 4 & 5 · ${SITE.version}`,
    heroTitle: 'Mach deinen Raspberry Pi zum Minecraft-Server — startklar in 5 Minuten.',
    heroLeadBeforeCode:
      'RedBerry ist ein schlankes, komplett kostenloses Betriebssystem-Image für deinen Raspberry Pi. SD-Karte flashen, einstecken und PaperMC-, Purpur-, Leaf-, Fabric- oder Vanilla-Welten direkt im Browser verwalten unter ',
    heroLeadAfterCode: '.',
    ctaDownload: `Image herunterladen (${SITE.version})`,
    ctaGuide: 'Schritt-für-Schritt-Anleitung',
    stats: [
      { value: '~20 MB', label: 'RAM-Bedarf des Go-Backends' },
      { value: '5 Engines', label: 'Paper, Purpur, Leaf, Fabric, Vanilla' },
      { value: 'Java 21 & 25', label: 'Automatische Runtime-Wahl' },
      { value: 'EN / DE UI', label: 'Zweisprachiges WCAG 2.2 AA Panel' },
    ],
    preview: {
      cpuLabel: 'CPU-Last',
      ramLabel: 'Freier RAM',
      tempLabel: 'Temperatur',
      instance1Name: 'Familien-Survival',
      instance1Meta: 'PaperMC 1.21.4 · Port 25565 · 3,0 GB RAM',
      instance1Status: 'Online · 5/12',
      instance2Name: 'Modded-Fabric-Labor',
      instance2Meta: 'Fabric 1.21.4 · Port 25566 · 2,0 GB RAM',
      instance2Status: 'Gestoppt',
    },
    featuresHeading: 'Entwickelt für maximale Leistung auf dem Raspberry Pi',
    featuresSubtitle:
      'Kein aufgeblähter Web-Stack, kein Docker-Overhead und kein Terminal nötig: RedBerry holt das Maximum aus deiner Pi-Hardware heraus.',
    features: [
      {
        num: '01',
        title: 'Plug & Play',
        codeBadge: '.img.xz',
        description:
          'Fertiges 64-Bit-Raspberry-Pi-Image zum direkten Flashen mit dem Raspberry Pi Imager — automatisches Java 21 & 25, mDNS (redberry.local) und der Server-Daemon funktionieren sofort.',
      },
      {
        num: '02',
        title: '~20 MB RAM Go-Backend',
        description:
          'Das einzelne statische Go-Binary benötigt minimalen Arbeitsspeicher und praktisch keine Leerlauf-CPU — damit maximal viel RAM für deine Minecraft-Welten bleibt.',
      },
      {
        num: '03',
        title: 'Multi-Instanz & RAM-Guard',
        description:
          'Betreibe mehrere Minecraft-Server parallel auf eigenen Ports. Der integrierte RAM-Guard verhindert Speicherüberlastung und hält deinen Pi absolut stabil.',
      },
      {
        num: '04',
        title: '5 Server-Engines & Auto-Java 21/25',
        description:
          'Installiere PaperMC, Purpur, Leaf, Fabric oder offizielles Vanilla direkt im Browser. RedBerry wählt automatisch Java 21 oder Java 25 passend zur Minecraft-Version.',
      },
      {
        num: '05',
        title: '1-Klick-OTA-Updates',
        description:
          'Aktualisiere RedBerry direkt über die Weboberfläche. Programmdateien (/opt/redberry) und Welten (/var/lib/redberry) sind strikt getrennt — inklusive SHA256-Prüfung und Auto-Rollback.',
      },
      {
        num: '06',
        title: 'Zweisprachig EN/DE & WCAG 2.2 AA',
        description:
          'Das Admin-Panel ist auf Englisch und Deutsch verfügbar, bietet kontraststarke Hell-/Dunkel-Designs, vollständige Tastaturbedienung und ein responsives Layout.',
      },
    ],
    quickstartHeading: 'Von der leeren SD-Karte ins Spiel in 3 Schritten',
    quickstartSubtitle: 'Keine Linux-Kenntnisse nötig und kein einziger Terminal-Befehl.',
    quickstartSteps: [
      {
        num: '1',
        title: 'Image flashen',
        description: `Lade ${SITE.imageFilename} herunter und schreibe es mit dem offiziellen Raspberry Pi Imager auf deine microSD-Karte.`,
      },
      {
        num: '2',
        title: 'Einstecken & starten',
        description:
          'microSD-Karte einsetzen, LAN-Kabel und USB-C-Netzteil anschließen und 1–2 Minuten auf den ersten Start warten.',
      },
      {
        num: '3',
        title: 'Erstellen & losspielen',
        description:
          'Öffne http://redberry.local, wähle eine der 5 Engines (PaperMC, Purpur, Leaf, Fabric oder Vanilla), akzeptiere die EULA und verbinde dich in Minecraft.',
      },
    ],
    quickstartCta: 'Zur vollständigen Schritt-für-Schritt-Anleitung',
    hardwareHeading: 'Was du brauchst: Hardware-Checkliste',
    hardwareSubtitle:
      'Für einen zuverlässigen 24/7-Betrieb ohne beschädigte Welten empfehlen wir diese fünf Komponenten. Auf der Hardware-Seite findest du außerdem den Pi-4-vs.-Pi-5-Vergleich.',
    hardwareCta: 'Komplette Hardware-Checkliste & Empfehlungen ansehen',
  },
  hardware: {
    badge: 'Empfohlene Hardware · Raspberry Pi 4 & 5',
    heading: 'Hardware-Checkliste für deinen Minecraft-Server',
    lead: 'RedBerry läuft auf jedem 64-Bit Raspberry Pi 4 oder Raspberry Pi 5. Mit einem stabilen Netzteil, aktiver Kühlung und einer schnellen A2-microSD-Karte läuft dein Server rund um die Uhr zuverlässig.',
    checklistHeading: 'Die 5 wichtigsten Komponenten',
    disclosureStrong: 'Transparenz-Hinweis:',
    disclosureBeforeStar: ' Mit ',
    disclosureAfterStar:
      ' markierte Links sind empfohlene Hardware-Affiliate-Links ohne Mehrkosten für dich. RedBerry selbst bleibt immer 100 % kostenlos und Open Source.',
    comparisonHeading: 'Welcher Raspberry Pi passt zu deiner Spielergruppe?',
    comparisonSubtitleBefore:
      'Typische Richtwerte für moderne Minecraft-Versionen (1.21+) mit PaperMC, Purpur oder Leaf bei ausgewogener Sichtweite (',
    comparisonSubtitleBetween: ' bis ',
    comparisonSubtitleAfter: ').',
    tableCaption: 'Leistungsvergleich der unterstützten Raspberry-Pi-Modelle für RedBerry',
    tableHeaders: {
      model: 'Modell',
      players: 'Empfohlene Spieler',
      instances: 'Gleichzeitige Instanzen',
      power: 'Typischer Verbrauch',
      summary: 'Fazit',
    },
    comparisonRows: [
      {
        model: 'Raspberry Pi 4 (4 GB)',
        players: '4–8 Spieler',
        instances: '1 Instanz (bis ~2,8 GB RAM)',
        power: '~4–6 W',
        summary: 'Guter Einstieg für kleine Freundesgruppen',
      },
      {
        model: 'Raspberry Pi 4 (8 GB)',
        players: '6–12 Spieler',
        instances: '1–2 Instanzen',
        power: '~5–7 W',
        summary: 'Zusätzliche Reserve für Backups und eine zweite Welt',
      },
      {
        model: 'Raspberry Pi 5 (4 GB)',
        players: '6–12 Spieler',
        instances: '1 Instanz (bis ~2,8 GB RAM)',
        power: '~5–9 W',
        summary: 'Deutlich schnellere Chunk-Generierung und Welt-Saves',
      },
      {
        model: 'Raspberry Pi 5 (8 GB)',
        players: '10–20+ Spieler',
        instances: '2–3 parallele Instanzen',
        power: '~6–10 W',
        summary: 'Beste Gesamtwahl für flüssige Performance',
      },
    ],
    ctaDownload: 'RedBerry-Image herunterladen',
    ctaGuide: 'Weiter zur Einrichtung',
    items: [
      {
        id: 'raspberry-pi',
        title: 'Raspberry Pi 5 (8 GB) oder Pi 4 (4–8 GB)',
        category: 'Empfohlene Hardware',
        badge: 'Basis-Board',
        summary:
          'Ein Raspberry Pi 5 mit 8 GB RAM liefert die beste Performance bei der Chunk-Generierung und trägt mehrere Minecraft-Instanzen gleichzeitig. Ein Raspberry Pi 4 (4 oder 8 GB) eignet sich ideal für kleinere Gruppen.',
        specs: [
          '4 GB RAM: ideal für 1 Server mit 4–8 Spielern',
          '8 GB RAM: ideal für 8–20+ Spieler oder Multi-Instanz-Betrieb',
          '64-Bit-ARMv8-CPU (Raspberry Pi 4 & Pi 5 offiziell unterstützt)',
        ],
        affiliateLabel: 'Raspberry Pi 5 (8 GB) ansehen *',
      },
      {
        id: 'microsd',
        title: 'microSD-Karte (ab 32 GB, Klasse A2)',
        category: 'Empfohlene Hardware',
        badge: 'Speicher',
        summary:
          'Minecraft schreibt laufend Chunks und Backups. Eine schnelle A2-Karte (z. B. SanDisk Extreme oder Samsung PRO Plus) verhindert Speicher-Lags und hält deutlich länger.',
        specs: [
          'Mindestens 32 GB (64 GB empfohlen bei regelmäßigen Backups)',
          'Application Performance Class A2 & UHS-I U3 / V30',
          'Langlebige Markenspeicher-Qualität zum Schutz deiner Welten',
        ],
        affiliateLabel: 'SanDisk Extreme 64 GB A2 ansehen *',
      },
      {
        id: 'power-supply',
        title: 'Offizielles USB-C-Netzteil (27 W Pi 5 / 15 W Pi 4)',
        category: 'Empfohlene Hardware',
        badge: 'Stromversorgung',
        summary:
          'Handy-Ladegeräte brechen unter Last oft in der Spannung ein. Ein offizielles Raspberry-Pi-Netzteil schützt deinen Server vor plötzlichen Neustarts und beschädigten Welten.',
        specs: [
          'Raspberry Pi 5: Offizielles 27-W-USB-C-PD-Netzteil (5 V / 5 A)',
          'Raspberry Pi 4: Offizielles 15-W-USB-C-Netzteil (5,1 V / 3 A)',
          'Ausgelegt für stabilen 24/7-Dauerbetrieb',
        ],
        affiliateLabel: 'Pi 5 Starter-Kit (inkl. Netzteil & Kühler) *',
      },
      {
        id: 'cooling',
        title: 'Aktive Kühlung & Gehäuse (Active Cooler)',
        category: 'Empfohlene Hardware',
        badge: 'Kühlung',
        summary:
          'Beim Erzeugen neuer Minecraft-Chunks arbeitet die CPU unter Volllast. Eine aktive Kühlung verhindert thermisches Drosseln und hält deinen Server stabil bei 20 TPS.',
        specs: [
          'Pi 5: Offizieller Raspberry Pi Active Cooler oder gut belüftetes Gehäuse',
          'Pi 4: Aluminium-Kühlgehäuse oder Gehäuse mit Lüfter',
          'RedBerry zeigt die Live-CPU-Temperatur direkt im Dashboard an',
        ],
        affiliateLabel: 'Pi 5 4 GB Kit (inkl. Gehäuse & Kühler) *',
      },
      {
        id: 'ethernet',
        title: 'Gigabit-Ethernet-Kabel (Cat 6)',
        category: 'Empfohlene Hardware',
        badge: 'Netzwerk',
        summary:
          'Der direkte Anschluss am Router sorgt für minimalen Ping, null Paketverlust und sofortigen Plug-&-Play-Zugriff unter http://redberry.local ganz ohne WLAN-Konfiguration.',
        specs: [
          'Cat-6- oder Cat-6a-Patchkabel (1–3 Meter je nach Router-Standort)',
          'Plug & Play: DHCP + mDNS funktionieren beim ersten Start automatisch',
          'Stabilere Latenz als WLAN für alle verbundenen Spieler',
        ],
        affiliateLabel: 'Netzwerk-Hinweise lesen',
      },
    ],
  },
  guide: {
    badge: 'Zeitaufwand: ~5–10 Minuten · Keine Linux-Kenntnisse nötig',
    heading: 'Schritt-für-Schritt-Anleitung',
    lead: 'In sechs klaren Schritten von einer leeren microSD-Karte zum laufenden Minecraft-Server auf deinem Raspberry Pi 4 oder Raspberry Pi 5.',
    stepsHeading: 'Einrichtung in 6 Schritten',
    step1: {
      titleBeforeCode: 'RedBerry-Image herunterladen (',
      titleAfterCode: ')',
      bodyBeforeLink: `Lade die aktuelle RedBerry-Image-Datei ${SITE.imageFilename} von unserer `,
      bodyLinkText: 'Download-Seite',
      bodyAfterLink: ' oder direkt über GitHub Releases herunter.',
      calloutTitle: 'Tipp: Archiv nicht entpacken',
      calloutBodyBeforeStrong: 'Du musst die ',
      calloutStrong: 'nicht',
      calloutBodyAfterStrong:
        ' vorher entpacken — der Raspberry Pi Imager verarbeitet komprimierte .img.xz-Images direkt.',
      btnDownload: 'Zur Download-Seite',
      btnImager: 'Raspberry Pi Imager laden',
    },
    step2: {
      title: 'microSD-Karte mit dem Raspberry Pi Imager flashen',
      introBeforeStrong:
        'Stecke deine microSD-Karte (mindestens 32 GB) in deinen Computer und starte den offiziellen ',
      introStrong: 'Raspberry Pi Imager',
      introAfterStrong: '. Wähle unten dein Betriebssystem:',
      tabs: {
        windows: 'Windows',
        macos: 'macOS',
        linux: 'Linux',
      },
      windowsSteps: [
        'Starte die heruntergeladene .exe-Installationsdatei des Raspberry Pi Imagers und öffne das Programm.',
        'Wähle unter „Raspberry Pi-Gerät“ deinen Raspberry Pi 5 oder Raspberry Pi 4.',
        'Klicke auf „Betriebssystem wählen“, scrolle ganz nach unten und wähle „Eigenes Image verwenden“.',
        `Wähle die heruntergeladene Datei ${SITE.imageFilename} aus deinem Downloads-Ordner.`,
        'Klicke auf „Speicher wählen“ und markiere deine microSD-Karte (alle Daten darauf werden gelöscht).',
        'Klicke auf „Weiter“. Wähle bei der Frage nach OS-Anpassungen unbedingt „Nein“ — RedBerry ist bereits vorkonfiguriert.',
        'Warte, bis Schreiben und Verifizierung abgeschlossen sind, und entferne die Karte sicher.',
      ],
      macosSteps: [
        'Öffne die .dmg-Datei des Raspberry Pi Imagers, ziehe die App in „Programme“ und starte sie.',
        'Wähle dein Raspberry-Pi-Modell (Pi 5 oder Pi 4).',
        `Klicke auf „Betriebssystem wählen“ → ganz unten „Eigenes Image verwenden“ und wähle ${SITE.imageFilename}.`,
        'Klicke auf „Speicher wählen“ und markiere deine microSD-Karte.',
        'Klicke auf „Weiter“ und wähle „Nein“ bei den OS-Anpassungen (keine manuelle SSH-Einrichtung nötig).',
        'Gib bei Aufforderung dein macOS-Administratorpasswort für den Schreibzugriff ein.',
        'Nach dem Abschluss wirft macOS die Karte automatisch aus — du kannst sie direkt entnehmen.',
      ],
      linuxSteps: [
        'Installiere den Raspberry Pi Imager über deine Paketverwaltung (z. B. sudo apt install rpi-imager oder Flatpak) und starte rpi-imager.',
        'Wähle dein Raspberry-Pi-Modell (Pi 5 oder Pi 4).',
        `Wähle „Betriebssystem wählen“ → „Eigenes Image verwenden“ → ${SITE.imageFilename}.`,
        'Wähle unter „Speicher wählen“ deine microSD-Karte aus.',
        'Klicke auf „Weiter“ und wähle „Nein“ bei den OS-Anpassungen — RedBerry konfiguriert Netzwerk, mDNS und Dienste automatisch.',
        'Warte auf die Verifizierung und entnehme anschließend die microSD-Karte.',
      ],
      calloutTitle: 'Kein manuelles SSH erforderlich',
      calloutBody:
        'Du musst im Raspberry Pi Imager weder SSH aktivieren noch einen Linux-Benutzer anlegen. RedBerry startet direkt als fertige Server-Appliance mit einsatzbereitem Web-Dashboard.',
    },
    step3: {
      title: 'SD-Karte einsetzen, Kabel anschließen & 1–2 Minuten warten',
      items: [
        'Setze die geflashte microSD-Karte in deinen Raspberry Pi ein.',
        'Verbinde den Raspberry Pi per Ethernet-Kabel direkt mit deinem Router oder Switch.',
        'Schließe zuletzt das offizielle USB-C-Netzteil an. Der Pi startet automatisch.',
        'Warte beim allerersten Start etwa 1 bis 2 Minuten: RedBerry erweitert das Dateisystem automatisch auf die volle SD-Kartengröße und startet den Dienst.',
      ],
    },
    step4: {
      titleBeforeCode: 'Im Browser ',
      titleAfterCode: ' öffnen',
      intro:
        'Öffne auf einem beliebigen PC, Smartphone oder Tablet im selben Heimnetzwerk deinen Browser und rufe folgende Adresse auf:',
      codeHeader: 'Lokale Netzwerkadresse',
      noPasswordBeforeStrong:
        'Für einen reibungslosen Start läuft RedBerry im lokalen Netzwerk zunächst ',
      noPasswordStrong: 'ohne Passwortabfrage',
      noPasswordAfterStrong:
        '. Du landest direkt auf dem zweisprachigen (EN/DE) Admin-Dashboard.',
      calloutTitleBeforeCode: 'Falls ',
      calloutTitleAfterCode: ' nicht lädt',
      calloutBodyBeforeCode1: 'Öffne die Oberfläche deines Routers, suche in der Geräteliste nach ',
      calloutBodyBetween:
        ' und gib stattdessen die angezeigte IP-Adresse im Browser ein — zum Beispiel ',
      calloutBodyAfterCode2: '.',
    },
    step5: {
      title: 'Erste Minecraft-Instanz erstellen, starten & beitreten',
      items: [
        'Klicke im RedBerry-Dashboard auf „Neue Instanz erstellen“.',
        'Vergib einen Namen (z. B. Survival-Welt) und wähle deine Engine: PaperMC, Purpur, Leaf, Fabric oder Vanilla.',
        'Wähle Minecraft-Version und RAM-Zuteilung — RedBerry wählt automatisch Java 21 oder Java 25 und der RAM-Guard schlägt ein sicheres Limit vor.',
        'Bestätige die Mojang Minecraft EULA per Häkchen und klicke auf „Erstellen“.',
        'Klicke auf „Starten“ — RedBerry lädt die Server-JAR herunter und erzeugt deine Welt (der erste Start dauert 1–3 Minuten).',
        'Starte Minecraft Java Edition → Mehrspieler → Server hinzufügen und gib redberry.local:25565 (oder DEINE-PI-IP:25565) als Serveradresse ein.',
      ],
    },
    step6: {
      title: 'Optional: Passwortschutz & 1-Klick-OTA-Updates',
      intro:
        'Sobald deine Welt läuft, verwaltest du Sicherheit und Software-Updates bequem direkt im Browser:',
      authStrong: 'Admin-Login aktivieren:',
      authBody:
        ' Unter System → Sicherheit kannst du jederzeit Benutzername und Passwort (mit Argon2id gehasht) setzen, um den Zugriff im Netzwerk abzusichern.',
      otaStrong: '1-Klick-OTA-Updates:',
      otaBody:
        ' Unter System → Updates prüft RedBerry auf neue Releases und aktualisiert mit einem Klick. Deine Welten, Backups und Konfigurationen liegen strikt in /var/lib/redberry, getrennt von der Anwendung in /opt/redberry — inklusive automatischem Rollback bei fehlgeschlagenem Health-Check.',
    },
    faqHeading: 'Häufig gestellte Fragen (FAQ)',
    faqSubtitle: 'Antworten zu Updates, Netzwerk, mehreren Instanzen und Spielen mit Freunden.',
    faqs: [
      {
        question: 'Bleiben meine Minecraft-Welten bei einem 1-Klick-Update wirklich erhalten?',
        answer:
          'Ja. RedBerry trennt Programmdateien (/opt/redberry) strikt von deinen Nutzerdaten (/var/lib/redberry). Vor einem OTA-Update werden laufende Server sauber gespeichert, das Binary atomar ausgetauscht und per Health-Check geprüft. Schlägt etwas fehl, erfolgt automatisch ein Rollback auf die vorherige Version.',
      },
      {
        question: 'Wie finde ich die IP-Adresse meines Pi, wenn redberry.local nicht funktioniert?',
        answer:
          'Manche Router oder Netzwerke leiten mDNS-Anfragen (.local) nicht automatisch weiter. Öffne die Admin-Oberfläche deines Routers (häufig fritz.box, 192.168.178.1 oder 192.168.1.1) und suche in der DHCP-Liste nach dem Hostnamen redberry. Diese IPv4-Adresse kannst du direkt im Browser und in Minecraft verwenden.',
      },
      {
        question: 'Kann ich mehrere Minecraft-Server gleichzeitig betreiben?',
        answer:
          'Ja! Jede Instanz läuft auf einem eigenen Port (z. B. 25565, 25566, 25567) und kann eine andere Engine nutzen (PaperMC, Purpur, Leaf, Fabric oder Vanilla). Vor dem Start prüft der integrierte RAM-Guard den freien Speicher plus Systemreserve, damit der Pi nie überlastet.',
      },
      {
        question: 'Wie können Freunde außerhalb meines Heimnetzwerks mitspielen?',
        answer:
          'Standardmäßig ist RedBerry nur im lokalen Netzwerk erreichbar. Für Freunde über das Internet kannst du entweder den TCP-Port 25565 im Router an die IP deines Raspberry Pi weiterleiten oder — noch sicherer — einen VPN-Tunnel wie WireGuard nutzen. Gib den Admin-Port 80 niemals direkt ins Internet frei.',
      },
      {
        question: 'Kann ich RedBerry auch über WLAN statt Ethernet betreiben?',
        answer:
          'Für niedrigen Ping ohne Paketverlust empfehlen wir klar Ethernet. Falls du dennoch WLAN nutzen möchtest, kannst du im Raspberry Pi Imager vor dem Flashen ausschließlich deine WLAN-Zugangsdaten unter OS-Anpassungen hinterlegen.',
      },
    ],
  },
  download: {
    badgePrefix: 'Aktuelles Release · ',
    heading: 'RedBerry herunterladen',
    lead: 'Sofort flashbares 64-Bit-SD-Karten-Image für Raspberry Pi 4 und Raspberry Pi 5. Direkt über GitHub Releases bereitgestellt — kostenlos, werbefrei und Open Source.',
    cardBadge: 'Empfohlener Download · ARM64',
    cardDescription:
      'Enthält Raspberry Pi OS Lite (64-Bit), automatische Java-21- & Java-25-Runtimes, mDNS (redberry.local), das schlanke RedBerry-Go-Backend sowie das zweisprachige (EN/DE) WCAG-2.2-AA-Web-Dashboard.',
    meta: {
      versionLabel: 'Version:',
      archLabel: 'Architektur:',
      archValue: '64-Bit ARM64 (Pi 4 & Pi 5)',
      formatLabel: 'Format:',
      formatAfterCode: ' (direkt mit dem Raspberry Pi Imager flashen)',
      licenseLabel: 'Lizenz:',
      licenseValue: 'MIT (Open Source)',
    },
    btnDownloadPrefix: '',
    btnDownloadSuffix: ' auf GitHub Releases laden',
    btnGuide: 'Anleitung lesen',
    otaCalloutTitle: 'RedBerry läuft bereits bei dir?',
    otaCalloutBeforeStrong: 'Du musst deine SD-Karte ',
    otaCalloutStrong: 'nicht',
    otaCalloutAfterStrong:
      ' neu flashen! Öffne einfach http://redberry.local und aktualisiere unter System → Updates mit dem 1-Klick-OTA-Updater. Alle Welten in /var/lib/redberry bleiben erhalten.',
    shaHeading: 'Integrität prüfen (SHA256-Prüfsumme)',
    shaIntroBeforeCode: 'Jedes GitHub-Release enthält eine ',
    shaIntroAfterCode:
      '-Datei, mit der du vor dem Flashen prüfen kannst, ob dein Download vollständig und unverändert ist:',
    shaWindows: 'Windows (PowerShell)',
    shaMacos: 'macOS (Terminal)',
    shaLinux: 'Linux (Terminal)',
    changelogHeading: 'Changelog & OTA-Updates',
    changelogBadgeSuffix: ' · Aktuelles Release',
    changelogItems: [
      '5 Minecraft-Server-Engines direkt in der Weboberfläche: PaperMC, Purpur, Leaf, Fabric und Vanilla.',
      'Automatische Java-21- & Java-25-Auswahl passend zur gewählten Minecraft-Version.',
      'Zweisprachiges Admin-Panel (Deutsch & Englisch) nach WCAG 2.2 AA mit Hell- und Dunkelmodus.',
      'Schlankes Go-Backend (~20 MB RAM) mit SQLite, Live-Telemetrie (CPU, RAM, Temperatur), WebSocket-Konsole und RAM-Guard.',
      'Kompletter server.properties-Editor, Whitelist/Ops/Bans-Verwaltung, geplante Backups und optionaler Argon2id-Login.',
      'Datensicherer 1-Klick-OTA-Updater mit SHA256-Prüfung und automatischem Rollback.',
    ],
    btnAllReleases: 'Alle Release Notes auf GitHub ansehen',
  },
};
