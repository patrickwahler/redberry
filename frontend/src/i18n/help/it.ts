import type { HelpContent } from './types';

export const helpIt: HelpContent = {
  articles: {
    gamemode: {
      title: 'Passare da Survival a Creative (e viceversa)',
      summary:
        'In Minecraft, modificare "gamemode" nelle Impostazioni Server influisce di default solo sui nuovi giocatori. Chi è già entrato mantiene la modalità salvata.',
      bullets: [
        'Subito a server avviato (senza riavvio): nella scheda "Console e Stato" esegui "gamemode creative <NomeGiocatore>" (o "gamemode creative @a" per tutti i giocatori online).',
        'Permanente per tutti all’accesso: in "Impostazioni Server" imposta "gamemode" su "creative" E attiva "force-gamemode", poi salva e riavvia il server.',
        'Cambiare in chat nel gioco: aggiungiti in "Giocatori e Liste → Operatori (ops)" per usare "/gamemode creative" o "/gamemode survival" direttamente in chat.',
      ],
    },
    'whitelist-ops': {
      title: 'Gestire Whitelist, Operatori (OP) e Ban',
      summary:
        'Le nuove istanze RedBerry partono con la whitelist disattivata, così gli amici nella tua rete possono entrare subito.',
      bullets: [
        'Attivare/disattivare la whitelist live: in "Giocatori e Liste → Whitelist" usa la casella "Attiva whitelist" in alto. Se il server è avviato ha effetto immediato senza riavvio.',
        'Operatori (OP): il livello 4 dà permessi admin completi (inclusi /stop e /op). Il livello 2 basta per /gamemode, /tp e /give.',
        'Giocatori e IP bannati: salvati in banned-players.json e banned-ips.json. Puoi anche usare "ban <Giocatore>" o "pardon <Giocatore>" nella console live.',
      ],
    },
    'seed-reset': {
      title: 'Cambiare il Seed del mondo o generare un nuovo mondo',
      summary:
        'Minecraft legge il seed (level-seed) solo la prima volta che crea una nuova cartella del mondo.',
      bullets: [
        'Per applicare un nuovo seed o ripartire da zero: imposta il "level-seed" desiderato in "Impostazioni Server" e cambia "level-name" da "world" a es. "world2".',
        'Salva e riavvia il server — Minecraft genererà subito un mondo pulito nella nuova cartella.',
        'La vecchia cartella del mondo resta intatta su disco, così puoi tornarci in qualsiasi momento.',
      ],
    },
    'engines-bedrock': {
      title: 'Quale motore server è migliore per Raspberry Pi? (incl. Bedrock / GeyserMC)',
      summary:
        'Su Raspberry Pi contano basso consumo di RAM ed efficienza single-core — Paper, Purpur, Leaf e Fabric sono le scelte migliori.',
      bullets: [
        'PaperMC, Purpur e Leaf: la scelta ideale per quasi ogni server Raspberry Pi. Bassi consumi di RAM e CPU, compatibili al 100% con i client Vanilla e supporto plugin completo.',
        'Fabric: ottimo per mod leggere lato server orientate alle prestazioni (come Lithium o FerriteCore). I grandi modpack Forge/NeoForge superano quasi sempre la RAM di un Raspberry Pi.',
        'Giocatori Bedrock (console, smartphone, tablet): usa un server Paper o Purpur e aggiungi il plugin GeyserMC (con Floodgate) per giocare insieme tra Bedrock e Java.',
        'Perché non Folia su Raspberry Pi? Folia offre vantaggi solo su host con 16+ core CPU e limita la compatibilità con la maggior parte dei plugin.',
      ],
    },
    performance: {
      title: 'Ottimizzare prestazioni e carico CPU su Raspberry Pi',
      summary:
        'Un carico CPU elevato durante l’esplorazione di nuovi chunk è normale su Raspberry Pi — poche impostazioni rendono il server più fluido e fresco.',
      bullets: [
        'Preferisci PaperMC a Vanilla: PaperMC funziona con i client Minecraft standard ma riduce il carico CPU su Raspberry Pi di 2–3 volte.',
        'Distanza visiva e di simulazione: "view-distance = 8" e "simulation-distance = 6" riducono i chunk attivi di circa il 60% con una differenza visiva minima.',
        'Proteggi la microSD: "sync-chunk-writes = false" evita blocchi I/O durante il salvataggio del mondo.',
        'Controlla la temperatura CPU: sopra gli 80 °C il Raspberry Pi riduce le frequenze — un dissipatore attivo lo mantiene di solito sotto i 55 °C.',
      ],
    },
    'multi-instance': {
      title: 'Più istanze contemporaneamente e RAM-Guard',
      summary:
        'Puoi creare più mondi Minecraft ed eseguirne diversi contemporaneamente su porte differenti.',
      bullets: [
        'Porte automatiche: RedBerry assegna automaticamente porte libere (25565, 25566, 25567 …). I giocatori si connettono con "redberry.local:25566" o "<IP-Pi>:25566".',
        'RAM-Guard: prima di avviare un’istanza, RedBerry controlla la memoria libera più un buffer di sicurezza per Linux (predefinito 512 MB, modificabile nelle Impostazioni).',
        'Se la memoria non basta, una finestra ti permette di fermare subito un’altra istanza in esecuzione.',
      ],
    },
    network: {
      title: 'Connettersi con gli amici (LAN e Internet)',
      summary:
        'Nella rete domestica "redberry.local:25565" o l’IP locale del tuo Pi funzionano subito senza configurazioni.',
      bullets: [
        'Giocare via Internet: apri nel router il port forwarding (TCP) solo per la porta Minecraft (es. 25565 → IP Raspberry Pi).',
        'Regola di sicurezza: non esporre mai direttamente su Internet la porta 80 del pannello admin RedBerry.',
        'Attiva la protezione con password in "Impostazioni e Aggiornamenti" se dispositivi non fidati condividono la tua rete.',
      ],
    },
    'java-backups': {
      title: 'Versioni Java (21 e 25) e Backup del mondo',
      summary:
        'RedBerry gestisce automaticamente la versione Java corretta e include backup integrati per ogni istanza.',
      bullets: [
        'Java 25 automatico: Minecraft 26.x richiede Java 25 mentre 1.21.x usa Java 21. Se Java 25 manca sul Pi, RedBerry scarica automaticamente Eclipse Temurin 25 (ARM64) al primo avvio.',
        'Backup: usa la scheda "Backup" per creare in qualsiasi momento archivi compressi .tar.gz del mondo e delle configurazioni.',
        'Ripristino: ferma sempre l’istanza prima di ripristinare un backup per mantenere integri i file del mondo.',
      ],
    },
    'ota-auth': {
      title: 'Aggiornamenti 1-Click (OTA) e Password dimenticata',
      summary:
        'Non devi mai riflashare la scheda SD per aggiornare RedBerry — i binari dell’app e i tuoi dati sono separati.',
      bullets: [
        'Aggiornamenti sicuri: i binari di RedBerry sono in /opt/redberry, mentre tutti i mondi, le configurazioni e i backup sono in /var/lib/redberry e non vengono mai sovrascritti.',
        'Rollback automatico: se una nuova versione fallisce il controllo al riavvio, il watchdog ripristina automaticamente la versione precedente.',
        'Password admin dimenticata? Connettiti via SSH al Pi ed esegui "sudo -u redberry /opt/redberry/redberry --data-dir /var/lib/redberry --reset-auth".',
      ],
    },
  },
  commands: {
    'gamemode-creative': 'Imposta subito un giocatore in modalità Creativa',
    'gamemode-survival': 'Imposta tutti i giocatori online in modalità Sopravvivenza',
    op: 'Assegna i permessi di operatore (admin) a un giocatore',
    'whitelist-toggle': 'Attiva o disattiva la whitelist dal vivo',
    'whitelist-add': 'Aggiunge un giocatore alla whitelist dal vivo',
    'time-day': 'Imposta l’ora del mondo al mattino / giorno',
    'weather-clear': 'Interrompe subito pioggia o temporali',
    difficulty: 'Cambia la difficoltà mentre il server è in esecuzione',
    'save-all': 'Salva subito il mondo su disco',
  },
};
