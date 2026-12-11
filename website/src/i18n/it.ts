import { SITE } from '../data/site';
import type { Translations } from './types';

export const it: Translations = {
  meta: {
    tagline: 'Software Open-Source per Server Minecraft su Raspberry Pi',
    keywords:
      'server Minecraft Raspberry Pi, Raspberry Pi 5 server Minecraft, Raspberry Pi 4 server Minecraft, PaperMC Purpur Leaf Fabric Vanilla Raspberry Pi, Java 21 Java 25 ARM64, pannello Minecraft self-hosted, immagine Raspberry Pi OS img.xz, RedBerry Minecraft',
    pages: {
      home: {
        title: 'Home',
        description:
          'RedBerry trasforma il tuo Raspberry Pi 4 o 5 in un server Minecraft leggero e open source con 5 motori (PaperMC, Purpur, Leaf, Fabric, Vanilla) e Java 21 & 25 automatici.',
      },
      guide: {
        title: 'Guida Passo-Passo',
        description:
          'Guida semplice a RedBerry: scrivi la scheda SD con Raspberry Pi Imager, apri redberry.local, avvia il tuo primo server Minecraft e usa gli aggiornamenti OTA in 1 clic.',
      },
      hardware: {
        title: 'Checklist Hardware',
        description:
          'Hardware consigliato per un server Minecraft RedBerry su Raspberry Pi: Raspberry Pi 4/5, microSD A2, alimentatore ufficiale, raffreddamento attivo e cavo Ethernet Gigabit.',
      },
      download: {
        title: 'Download',
        description: `Scarica l'immagine ufficiale RedBerry per Raspberry Pi (${SITE.imageFilename}) da GitHub Releases — inclusa verifica SHA256 e changelog.`,
      },
    },
  },
  a11y: {
    skipToMain: 'Vai al contenuto principale',
    homeAriaLabel: 'RedBerry Home',
    primaryNav: 'Navigazione principale',
    languageSwitcher: 'Selezione lingua',
    themeSwitchToDark: 'Passa al tema scuro',
    themeSwitchToLight: 'Passa al tema chiaro',
    themeLabelDark: 'Scuro',
    themeLabelLight: 'Chiaro',
    menuButton: 'Menu',
    copyButton: 'Copia',
    copiedButton: 'Copiato',
    copySuccess: 'Comando copiato negli appunti.',
    copyError: 'Copia non riuscita. Seleziona e copia il testo manualmente.',
    heroStatsLabel: 'Punti di forza',
    previewLabel: 'Anteprima della dashboard RedBerry',
    osTabsLabel: 'Sistema operativo per Raspberry Pi Imager',
  },
  nav: {
    home: 'Home',
    guide: 'Guida',
    hardware: 'Hardware',
    download: 'Download',
    github: 'GitHub',
  },
  footer: {
    brandHeading: `${SITE.name} — Sistema Operativo Minecraft Open-Source`,
    brandSummaryBeforeLicense:
      'Software gratuito e leggero per server Minecraft su Raspberry Pi 4 e 5. Rilasciato sotto ',
    licenseName: 'Licenza MIT',
    brandSummaryAfterLicense: '.',
    docsHeading: 'Documentazione',
    docLinks: {
      home: 'Home',
      guide: 'Guida Passo-Passo',
      hardware: 'Checklist Hardware',
      download: 'Scarica Immagine',
    },
    communityHeading: 'Open Source e Community',
    communityLinks: {
      github: 'Repository GitHub',
      contributing: 'Guida ai Contributi',
      releases: 'Release e Changelog',
      sponsors: 'Supporta il Progetto',
    },
    bottomLeft: 'RedBerry è 100% Open Source (Licenza MIT) — nessun abbonamento, nessun paywall.',
    bottomRight:
      'Minecraft è un marchio di Mojang AB. Non affiliato ufficialmente a Mojang o Raspberry Pi.',
  },
  sponsor: {
    badge: '100% Open Source · Licenza MIT',
    heading: 'Gratuito per tutti — sviluppato in modo aperto',
    description:
      'RedBerry è completamente open source, senza pubblicità e senza paywall. Se RedBerry ti fa risparmiare tempo o alimenta la tua community, puoi sostenere il progetto con una stella su GitHub, una pull request o una donazione facoltativa per hardware di test e hosting.',
    contributeGithub: 'Contribuisci su GitHub',
    githubSponsors: 'GitHub Sponsors',
    supportKofi: 'Supporta su Ko-fi',
    creatorSite: 'bitekenny.com',
  },
  home: {
    heroBadge: `Open Source · Licenza MIT · Raspberry Pi 4 & 5 · ${SITE.version}`,
    heroTitle: 'Trasforma il tuo Raspberry Pi in un server Minecraft — pronto in 5 minuti.',
    heroLeadBeforeCode:
      'RedBerry è un immagine leggera e completamente gratuita per il tuo Raspberry Pi. Scrivi la scheda SD, collegalo e gestisci mondi PaperMC, Purpur, Leaf, Fabric o Vanilla direttamente dal browser su ',
    heroLeadAfterCode: '.',
    ctaDownload: `Scarica Immagine (${SITE.version})`,
    ctaGuide: 'Guida Passo-Passo',
    stats: [
      { value: '~20 MB', label: 'RAM usata dal backend Go' },
      { value: '5 Motori', label: 'Paper, Purpur, Leaf, Fabric, Vanilla' },
      { value: 'Java 21 & 25', label: 'Selezione automatica runtime' },
      { value: 'UI EN / DE', label: 'Pannello bilingue WCAG 2.2 AA' },
    ],
    preview: {
      cpuLabel: 'Carico CPU',
      ramLabel: 'RAM Libera',
      tempLabel: 'Temperatura',
      instance1Name: 'Survival Famiglia',
      instance1Meta: 'PaperMC 1.21.4 · Porta 25565 · 3,0 GB RAM',
      instance1Status: 'Online · 5/12',
      instance2Name: 'Lab Fabric Moddato',
      instance2Meta: 'Fabric 1.21.4 · Porta 25566 · 2,0 GB RAM',
      instance2Status: 'Fermato',
    },
    featuresHeading: 'Progettato per le massime prestazioni su Raspberry Pi',
    featuresSubtitle:
      'Nessuno stack web pesante, nessun overhead Docker e nessun terminale richiesto: RedBerry sfrutta al massimo il tuo Raspberry Pi.',
    features: [
      {
        num: '01',
        title: 'Plug & Play',
        codeBadge: '.img.xz',
        description:
          'Immagine 64-bit pronta da scrivere con Raspberry Pi Imager: Java 21 & 25 automatici, mDNS (redberry.local) e il demone server funzionano subito al primo avvio.',
      },
      {
        num: '02',
        title: 'Backend Go da ~20 MB di RAM',
        description:
          'Un unico eseguibile statico in Go consuma pochissima memoria e quasi zero CPU a riposo, lasciando quanta più RAM possibile ai tuoi mondi Minecraft.',
      },
      {
        num: '03',
        title: 'Multi-Istanza e RAM Guard',
        description:
          'Esegui più server Minecraft contemporaneamente su porte diverse. Il RAM Guard integrato impedisce il sovraccarico della memoria mantenendo il Pi stabile.',
      },
      {
        num: '04',
        title: '5 Motori Server e Java 21/25 Automatico',
        description:
          'Installa PaperMC, Purpur, Leaf, Fabric o Vanilla ufficiale dal browser. RedBerry seleziona automaticamente Java 21 o Java 25 in base alla versione di Minecraft.',
      },
      {
        num: '05',
        title: 'Aggiornamenti OTA in 1 Clic',
        description:
          'Aggiorna RedBerry direttamente dalla web UI. I binari (/opt/redberry) e i mondi (/var/lib/redberry) sono separati, con verifica SHA256 e rollback automatico.',
      },
      {
        num: '06',
        title: 'Pannello Bilingue EN/DE e WCAG 2.2 AA',
        description:
          'Il pannello di amministrazione è disponibile in inglese e tedesco, con temi Chiaro/Scuro ad alto contrasto, navigazione da tastiera completa e layout responsive.',
      },
    ],
    quickstartHeading: 'Dalla scheda SD vuota al gioco in 3 passaggi',
    quickstartSubtitle: 'Nessuna esperienza Linux necessaria e nessun comando da terminale.',
    quickstartSteps: [
      {
        num: '1',
        title: "Scrivi l'immagine",
        description: `Scarica ${SITE.imageFilename} e scrivilo sulla tua microSD usando il Raspberry Pi Imager ufficiale.`,
      },
      {
        num: '2',
        title: 'Collega e avvia',
        description:
          'Inserisci la microSD, collega il cavo Ethernet e l’alimentatore USB-C, quindi attendi 1–2 minuti per il primo avvio.',
      },
      {
        num: '3',
        title: 'Crea e gioca',
        description:
          'Apri http://redberry.local, scegli uno dei 5 motori (PaperMC, Purpur, Leaf, Fabric o Vanilla), accetta l’EULA e entra da Minecraft.',
      },
    ],
    quickstartCta: 'Leggi la Guida Passo-Passo Completa',
    hardwareHeading: 'Cosa ti serve: Checklist Hardware',
    hardwareSubtitle:
      'Per un funzionamento 24/7 affidabile senza rischi di corruzione dei mondi consigliamo questi cinque componenti. Consulta la pagina hardware per il confronto tra Pi 4 e Pi 5.',
    hardwareCta: 'Vedi la Checklist Hardware Completa e i Consigli',
  },
  hardware: {
    badge: 'Hardware Consigliato · Raspberry Pi 4 & 5',
    heading: 'Checklist Hardware per il Tuo Server Minecraft',
    lead: 'RedBerry funziona su qualsiasi Raspberry Pi 4 o Raspberry Pi 5 a 64-bit. Abbinare la scheda a un alimentatore affidabile, raffreddamento attivo e una microSD A2 veloce garantisce stabilità 24/7.',
    checklistHeading: 'I 5 Componenti Essenziali',
    disclosureStrong: 'Nota sulla trasparenza:',
    disclosureBeforeStar: ' I link contrassegnati con ',
    disclosureAfterStar:
      ' sono link affiliati a hardware consigliato senza costi aggiuntivi per te. RedBerry è e resterà sempre 100% gratuito e open source.',
    comparisonHeading: 'Quale Raspberry Pi è adatto al tuo gruppo di gioco?',
    comparisonSubtitleBefore:
      'Linee guida tipiche per le versioni moderne di Minecraft (1.21+) con PaperMC, Purpur o Leaf e distanza visiva bilanciata (da ',
    comparisonSubtitleBetween: ' a ',
    comparisonSubtitleAfter: ').',
    tableCaption: 'Confronto prestazionale dei modelli Raspberry Pi supportati da RedBerry',
    tableHeaders: {
      model: 'Modello',
      players: 'Giocatori Consigliati',
      instances: 'Istanze Simultanee',
      power: 'Consumo Tipico',
      summary: 'Riepilogo',
    },
    comparisonRows: [
      {
        model: 'Raspberry Pi 4 (4 GB)',
        players: '4–8 giocatori',
        instances: '1 istanza (fino a ~2,8 GB RAM)',
        power: '~4–6 W',
        summary: 'Ottimo punto di partenza per piccoli gruppi di amici',
      },
      {
        model: 'Raspberry Pi 4 (8 GB)',
        players: '6–12 giocatori',
        instances: '1–2 istanze',
        power: '~5–7 W',
        summary: 'Margine extra per backup e un secondo mondo',
      },
      {
        model: 'Raspberry Pi 5 (4 GB)',
        players: '6–12 giocatori',
        instances: '1 istanza (fino a ~2,8 GB RAM)',
        power: '~5–9 W',
        summary: 'Generazione dei chunk e salvataggi molto più rapidi',
      },
      {
        model: 'Raspberry Pi 5 (8 GB)',
        players: '10–20+ giocatori',
        instances: '2–3 istanze simultanee',
        power: '~6–10 W',
        summary: 'La scelta migliore in assoluto per prestazioni fluide',
      },
    ],
    ctaDownload: 'Scarica Immagine RedBerry',
    ctaGuide: 'Continua alla Guida',
    items: [
      {
        id: 'raspberry-pi',
        title: 'Raspberry Pi 5 (8 GB) o Pi 4 (4–8 GB)',
        category: 'Hardware Consigliato',
        badge: 'Scheda Base',
        summary:
          'Un Raspberry Pi 5 da 8 GB offre la massima velocità nella generazione dei chunk e gestisce più istanze Minecraft insieme. Un Raspberry Pi 4 (4 o 8 GB) è perfetto per gruppi più piccoli.',
        specs: [
          '4 GB RAM: ideale per 1 server con 4–8 giocatori',
          '8 GB RAM: ideale per 8–20+ giocatori o hosting multi-istanza',
          'CPU ARMv8 a 64-bit (Raspberry Pi 4 e Pi 5 supportati ufficialmente)',
        ],
        affiliateLabel: 'Vedi Raspberry Pi 5 (8 GB) *',
      },
      {
        id: 'microsd',
        title: 'Scheda microSD (32 GB+ Classe A2)',
        category: 'Hardware Consigliato',
        badge: 'Archiviazione',
        summary:
          'Minecraft scrive continuamente chunk e backup. Una scheda veloce di classe A2 (come SanDisk Extreme o Samsung PRO Plus) evita lag di salvataggio e dura molto più a lungo.',
        specs: [
          'Almeno 32 GB (64 GB consigliati se esegui backup frequenti)',
          'Application Performance Class A2 e UHS-I U3 / V30',
          'Affidabilità di marca per proteggere i tuoi mondi',
        ],
        affiliateLabel: 'Vedi SanDisk Extreme 64 GB A2 *',
      },
      {
        id: 'power-supply',
        title: 'Alimentatore USB-C Ufficiale (27 W Pi 5 / 15 W Pi 4)',
        category: 'Hardware Consigliato',
        badge: 'Alimentazione',
        summary:
          'I caricabatterie per smartphone spesso calano di tensione sotto carico. Un alimentatore ufficiale Raspberry Pi protegge il server da riavvii improvvisi e mondi corrotti.',
        specs: [
          'Raspberry Pi 5: Alimentatore ufficiale USB-C PD 27 W (5 V / 5 A)',
          'Raspberry Pi 4: Alimentatore ufficiale USB-C 15 W (5,1 V / 3 A)',
          'Progettato per un funzionamento continuo 24/7',
        ],
        affiliateLabel: 'Vedi Kit Starter Pi 5 (incl. Alimentatore & Cooler) *',
      },
      {
        id: 'cooling',
        title: 'Raffreddamento Attivo e Case (Active Cooler)',
        category: 'Hardware Consigliato',
        badge: 'Raffreddamento',
        summary:
          'La generazione di nuovi chunk mette la CPU sotto stress. Il raffreddamento attivo evita il thermal throttling e mantiene il server fisso a 20 TPS.',
        specs: [
          'Pi 5: Raspberry Pi Active Cooler ufficiale o case ventilato',
          'Pi 4: Case dissipatore in alluminio o case con ventola',
          'RedBerry mostra la temperatura CPU in tempo reale nella dashboard',
        ],
        affiliateLabel: 'Vedi Kit Pi 5 4 GB (incl. Case & Cooler) *',
      },
      {
        id: 'ethernet',
        title: 'Cavo Ethernet Gigabit (Cat 6)',
        category: 'Hardware Consigliato',
        badge: 'Rete',
        summary:
          'Il collegamento diretto al router garantisce il ping più basso, zero pacchetti persi e accesso immediato plug-and-play su http://redberry.local senza configurare il Wi-Fi.',
        specs: [
          'Cavo patch Cat 6 o Cat 6a (1–3 metri secondo la distanza dal router)',
          'Plug & Play: DHCP + mDNS funzionano automaticamente al primo avvio',
          'Latenza molto più stabile rispetto al Wi-Fi per tutti i giocatori',
        ],
        affiliateLabel: 'Leggi le Note di Rete',
      },
    ],
  },
  guide: {
    badge: 'Tempo richiesto: ~5–10 minuti · Nessuna esperienza Linux necessaria',
    heading: 'Guida Passo-Passo',
    lead: 'Sei semplici passaggi per passare da una scheda microSD vuota a un server Minecraft attivo sul tuo Raspberry Pi 4 o Raspberry Pi 5.',
    stepsHeading: 'Configurazione in 6 Passaggi',
    step1: {
      titleBeforeCode: "Scarica l'immagine RedBerry (",
      titleAfterCode: ')',
      bodyBeforeLink: `Scarica l'ultima immagine RedBerry ${SITE.imageFilename} dalla nostra `,
      bodyLinkText: 'pagina Download',
      bodyAfterLink: ' o direttamente da GitHub Releases.',
      calloutTitle: "Suggerimento: non estrarre l'archivio",
      calloutBodyBeforeStrong: 'Non è ',
      calloutStrong: 'necessario',
      calloutBodyAfterStrong:
        ' decomprimere il file .img.xz prima. Raspberry Pi Imager legge direttamente le immagini compresse .img.xz.',
      btnDownload: 'Vai alla Pagina Download',
      btnImager: 'Scarica Raspberry Pi Imager',
    },
    step2: {
      title: 'Scrivi la microSD con Raspberry Pi Imager',
      introBeforeStrong:
        'Inserisci la tua microSD (almeno 32 GB) nel computer e avvia il software ufficiale ',
      introStrong: 'Raspberry Pi Imager',
      introAfterStrong: '. Seleziona il tuo sistema operativo qui sotto:',
      tabs: {
        windows: 'Windows',
        macos: 'macOS',
        linux: 'Linux',
      },
      windowsSteps: [
        'Esegui il file di installazione .exe di Raspberry Pi Imager e apri il programma.',
        'Sotto Dispositivo Raspberry Pi scegli Raspberry Pi 5 o Raspberry Pi 4.',
        'Clicca su Scegli OS, scorri fino in fondo e seleziona Usa immagine personalizzata.',
        `Seleziona il file ${SITE.imageFilename} scaricato nella cartella Download.`,
        'Clicca su Scegli Scheda SD e seleziona la tua microSD (tutti i dati presenti verranno cancellati).',
        'Clicca su Avanti. Quando ti viene chiesto di applicare personalizzazioni OS, scegli No — RedBerry è già preconfigurato.',
        'Attendi la fine della scrittura e della verifica, quindi rimuovi la scheda in sicurezza.',
      ],
      macosSteps: [
        'Apri il file .dmg di Raspberry Pi Imager, trascina l’app in Applicazioni e avviala.',
        'Seleziona il tuo modello di Raspberry Pi (Pi 5 o Pi 4).',
        `Clicca su Scegli OS → scorri in fondo → Usa immagine personalizzata e seleziona ${SITE.imageFilename}.`,
        'Clicca su Scegli Scheda SD e seleziona la tua microSD.',
        'Clicca su Avanti e scegli No per le personalizzazioni OS (non serve configurare SSH manualmente).',
        'Inserisci la password di amministratore macOS se richiesta per autorizzare la scrittura su disco.',
        'Al termine, macOS smonta automaticamente la scheda così potrai rimuoverla.',
      ],
      linuxSteps: [
        'Installa Raspberry Pi Imager tramite il gestore pacchetti (es. sudo apt install rpi-imager o Flatpak) ed esegui rpi-imager.',
        'Seleziona il tuo modello di Raspberry Pi (Pi 5 o Pi 4).',
        `Seleziona Scegli OS → Usa immagine personalizzata → ${SITE.imageFilename}.`,
        'Seleziona la tua microSD sotto Scegli Scheda SD.',
        'Clicca su Avanti e scegli No per le personalizzazioni OS — RedBerry configura automaticamente rete, mDNS e servizi.',
        'Attendi il completamento della verifica e rimuovi la microSD.',
      ],
      calloutTitle: 'Nessun SSH manuale richiesto',
      calloutBody:
        'Non devi abilitare SSH né creare un utente Linux in Raspberry Pi Imager. RedBerry si avvia direttamente come appliance server pronta con dashboard web integrata.',
    },
    step3: {
      title: 'Inserisci la SD, collega i cavi e attendi 1–2 minuti',
      items: [
        'Inserisci la microSD appena scritta nel tuo Raspberry Pi.',
        'Collega il Raspberry Pi al router o switch tramite un cavo Ethernet.',
        'Collega per ultimo l’alimentatore USB-C ufficiale. Il Pi si avvierà automaticamente.',
        'Attendi circa 1–2 minuti al primo avvio: RedBerry espande automaticamente il filesystem su tutta la microSD e avvia il servizio.',
      ],
    },
    step4: {
      titleBeforeCode: 'Apri ',
      titleAfterCode: ' nel Browser',
      intro:
        'Da qualsiasi computer, smartphone o tablet connesso alla stessa rete domestica, apri il browser e visita:',
      codeHeader: 'Indirizzo web sulla rete locale',
      noPasswordBeforeStrong:
        'Per rendere l’avvio immediato, RedBerry parte sulla rete locale ',
      noPasswordStrong: 'senza richiesta di password',
      noPasswordAfterStrong:
        '. Accederai direttamente alla dashboard di amministrazione bilingue (EN/DE).',
      calloutTitleBeforeCode: 'Se ',
      calloutTitleAfterCode: ' non si apre',
      calloutBodyBeforeCode1:
        'Apri la pagina di amministrazione del tuo router, cerca il dispositivo chiamato ',
      calloutBodyBetween:
        ' nell’elenco dei dispositivi connessi e inserisci il suo indirizzo IP nel browser — ad esempio ',
      calloutBodyAfterCode2: '.',
    },
    step5: {
      title: 'Crea la Tua Prima Istanza Minecraft, Avvia e Gioca',
      items: [
        'Nella dashboard RedBerry clicca su Crea Nuova Istanza.',
        'Scegli un nome (es. Mondo Survival) e seleziona il motore: PaperMC, Purpur, Leaf, Fabric o Vanilla.',
        'Seleziona la versione di Minecraft e la RAM — RedBerry sceglie automaticamente Java 21 o Java 25 e RAM Guard propone un limite sicuro.',
        'Spunta la casella per accettare la Mojang Minecraft EULA e clicca su Crea.',
        'Clicca su Avvia — RedBerry scarica il JAR del server e genera il mondo (il primo avvio richiede 1–3 minuti).',
        'Apri Minecraft Java Edition → Multigiocatore → Aggiungi server e inserisci redberry.local:25565 (oppure IP-DEL-PI:25565).',
      ],
    },
    step6: {
      title: 'Opzionale: Attiva la Password e gli Aggiornamenti OTA in 1 Clic',
      intro:
        'Una volta avviato il tuo mondo, puoi gestire sicurezza e aggiornamenti direttamente dal browser:',
      authStrong: 'Attiva il Login Admin:',
      authBody:
        ' Vai su Sistema → Sicurezza per impostare nome utente e password (protetti con Argon2id) ogni volta che vuoi limitare l’accesso sulla tua rete.',
      otaStrong: 'Aggiornamenti OTA in 1 Clic:',
      otaBody:
        ' Sotto Sistema → Aggiornamenti, RedBerry controlla le nuove release e aggiorna con un clic. Mondi, backup e configurazioni restano in /var/lib/redberry, separati dai binari in /opt/redberry — con rollback automatico in caso di errori.',
    },
    faqHeading: 'Domande Frequenti (FAQ)',
    faqSubtitle: 'Risposte su aggiornamenti, rete, istanze multiple e gioco con gli amici.',
    faqs: [
      {
        question: 'I miei mondi Minecraft restano davvero al sicuro durante un aggiornamento in 1 clic?',
        answer:
          'Sì. RedBerry separa rigorosamente i file applicativi (/opt/redberry) dai dati utente (/var/lib/redberry). Durante un aggiornamento OTA i server vengono salvati in modo pulito, il binario viene sostituito atomicamente e un controllo di integrità verifica la nuova versione. Se qualcosa fallisce, RedBerry ripristina automaticamente la versione precedente.',
      },
      {
        question: 'Come trovo l’indirizzo IP del Raspberry Pi se redberry.local non funziona?',
        answer:
          'Alcuni router o reti non inoltrano automaticamente le richieste mDNS (.local). Apri il pannello del router (spesso 192.168.1.1 o 192.168.0.1) e cerca il nome host redberry nella lista dei client DHCP. Puoi usare direttamente quell’indirizzo IPv4 nel browser e in Minecraft.',
      },
      {
        question: 'Posso eseguire più server Minecraft contemporaneamente?',
        answer:
          'Sì! Ogni istanza gira sulla propria porta (es. 25565, 25566, 25567) e può usare un motore diverso (PaperMC, Purpur, Leaf, Fabric o Vanilla). Prima dell’avvio, il RAM Guard verifica la memoria libera più una riserva di sicurezza per evitare crash.',
      },
      {
        question: 'Come possono unirsi amici fuori dalla mia rete domestica?',
        answer:
          'Di default RedBerry è raggiungibile solo nella rete locale. Per permettere agli amici di collegarsi da Internet puoi inoltrare la porta TCP 25565 sul router verso l’IP del Raspberry Pi oppure — ancora più sicuro — usare una VPN come WireGuard. Non esporre mai la porta 80 della dashboard su Internet.',
      },
      {
        question: 'Posso usare RedBerry via Wi-Fi invece che via Ethernet?',
        answer:
          'Consigliamo vivamente Ethernet per ping minimo e zero perdita di pacchetti. Se preferisci comunque il Wi-Fi, puoi inserire solo le credenziali Wi-Fi nelle impostazioni OS di Raspberry Pi Imager prima di scrivere la scheda.',
      },
    ],
  },
  download: {
    badgePrefix: 'Ultima Release · ',
    heading: 'Scarica RedBerry',
    lead: 'Immagine SD a 64-bit pronta da scrivere per Raspberry Pi 4 e Raspberry Pi 5. Ospitata direttamente su GitHub Releases — gratuita, senza pubblicità e open source.',
    cardBadge: 'Download Consigliato · ARM64',
    cardDescription:
      'Include Raspberry Pi OS Lite (64-bit), runtime automatici Java 21 & 25, mDNS (redberry.local), il leggero backend Go di RedBerry e la dashboard web bilingue EN/DE conforme a WCAG 2.2 AA.',
    meta: {
      versionLabel: 'Versione:',
      archLabel: 'Architettura:',
      archValue: '64-bit ARM64 (Pi 4 & Pi 5)',
      formatLabel: 'Formato:',
      formatAfterCode: ' (scrivi direttamente con Raspberry Pi Imager)',
      licenseLabel: 'Licenza:',
      licenseValue: 'MIT (Open Source)',
    },
    btnDownloadPrefix: 'Scarica ',
    btnDownloadSuffix: ' su GitHub Releases',
    btnGuide: 'Leggi la Guida',
    otaCalloutTitle: 'Usi già RedBerry?',
    otaCalloutBeforeStrong: 'Non devi ',
    otaCalloutStrong: 'riscrivere',
    otaCalloutAfterStrong:
      ' la scheda SD! Apri semplicemente http://redberry.local e aggiorna da Sistema → Aggiornamenti con l’updater OTA in 1 clic. Tutti i mondi in /var/lib/redberry restano intatti.',
    shaHeading: 'Verifica Integrità (Checksum SHA256)',
    shaIntroBeforeCode: 'Ogni release su GitHub include un file ',
    shaIntroAfterCode:
      ' per verificare che il download sia completo e integro prima della scrittura:',
    shaWindows: 'Windows (PowerShell)',
    shaMacos: 'macOS (Terminale)',
    shaLinux: 'Linux (Terminale)',
    changelogHeading: 'Changelog e Aggiornamenti OTA',
    changelogBadgeSuffix: ' · Ultima Release',
    changelogItems: [
      '5 motori server Minecraft supportati direttamente nella UI: PaperMC, Purpur, Leaf, Fabric e Vanilla.',
      'Selezione automatica di Java 21 e Java 25 in base alla versione di Minecraft scelta.',
      'Pannello di amministrazione bilingue Inglese/Tedesco (EN/DE) conforme a WCAG 2.2 AA con tema Chiaro e Scuro.',
      'Backend Go leggero (~20 MB RAM) con SQLite, telemetria live (CPU, RAM, temperatura), console WebSocket e RAM Guard.',
      'Editor completo di server.properties, gestione whitelist/ops/ban, backup programmati e login opzionale Argon2id.',
      'Updater OTA in 1 clic sicuro per i dati con verifica SHA256 e rollback automatico.',
    ],
    btnAllReleases: 'Vedi Tutte le Note di Rilascio su GitHub',
  },
};
