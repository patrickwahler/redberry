import { useMemo, useState } from 'preact/hooks';
import { useI18n } from '../i18n';

type WikiCategory = 'all' | 'gameplay' | 'players' | 'performance' | 'system';

interface WikiArticle {
  id: string;
  category: Exclude<WikiCategory, 'all'>;
  title: { de: string; en: string };
  summary: { de: string; en: string };
  bullets: { de: string[]; en: string[] };
  command?: string;
}

interface CommandItem {
  cmd: string;
  desc: { de: string; en: string };
}

const WIKI_ARTICLES: WikiArticle[] = [
  {
    id: 'gamemode',
    category: 'gameplay',
    title: {
      de: 'Survival in Creative umstellen (und umgekehrt)',
      en: 'Switching Survival to Creative (and vice versa)',
    },
    summary: {
      de: 'In Minecraft gilt die Einstellung „gamemode“ in den Server-Einstellungen standardmäßig nur für neu beitretende Spieler. Bereits bekannte Spieler behalten ihren gespeicherten Modus.',
      en: 'In Minecraft, changing "gamemode" in Server Settings only affects new players by default. Players who already joined keep their saved gamemode.',
    },
    bullets: {
      de: [
        'Sofort im laufenden Spiel (ohne Neustart): Im Tab „Konsole & Status“ den Befehl „gamemode creative <Spielername>“ (oder „gamemode creative @a“ für alle aktiven Spieler) eingeben.',
        'Dauerhaft für alle beim Beitreten: In „Server-Einstellungen“ sowohl „gamemode“ auf „creative“ stellen ALS AUCH „force-gamemode“ aktivieren, speichern und Server neu starten.',
        'Im Minecraft-Chat selbst wechseln: Trag dich im Tab „Spieler & Listen → Operatoren (ops)“ ein, dann funktioniert im Spiel „/gamemode creative“ oder „/gamemode survival“.',
      ],
      en: [
        'Right away while running (no restart): In the "Console & Status" tab, run "gamemode creative <PlayerName>" (or "gamemode creative @a" for everyone online).',
        'Permanent for all players on join: In "Server Settings", set "gamemode" to "creative" AND enable "force-gamemode", then save and restart the server.',
        'Switch in-game via chat: Add yourself under "Players & Lists → Operators (ops)" so you can run "/gamemode creative" or "/gamemode survival" directly in chat.',
      ],
    },
    command: 'gamemode creative @a',
  },
  {
    id: 'whitelist-ops',
    category: 'players',
    title: {
      de: 'Whitelist, Operatoren (OP) & Bans verwalten',
      en: 'Managing Whitelist, Operators (OP) & Bans',
    },
    summary: {
      de: 'Standardmäßig ist die Whitelist bei neuen RedBerry-Instanzen deaktiviert, damit Freunde im Heimnetz sofort beitreten können.',
      en: 'New RedBerry instances start with the whitelist disabled so friends on your network can join immediately.',
    },
    bullets: {
      de: [
        'Whitelist direkt ein-/ausschalten: Im Tab „Spieler & Listen → Whitelist“ gibt es oben den direkten Haken „Whitelist aktivieren“. Bei laufendem Server wirkt er sofort ohne Neustart.',
        'Operatoren (OP): Stufe 4 gibt volle Admin-Rechte (alle Befehle inklusive /stop und /op). Stufe 2 reicht für /gamemode, /tp und /give.',
        'Gebannte Spieler & IPs: Einträge werden in banned-players.json bzw. banned-ips.json gespeichert. Im laufenden Betrieb kannst du auch „ban <Spieler>“ oder „pardon <Spieler>“ in der Konsole nutzen.',
      ],
      en: [
        'Toggle whitelist live: Under "Players & Lists → Whitelist", use the "Enable whitelist" checkbox at the top. If the server is running, it takes effect immediately without restarting.',
        'Operators (OP): Level 4 grants full admin permissions (including /stop and /op). Level 2 is enough for /gamemode, /tp, and /give.',
        'Banned players & IPs: Stored in banned-players.json and banned-ips.json. You can also run "ban <Player>" or "pardon <Player>" directly in the live console.',
      ],
    },
    command: 'whitelist off',
  },
  {
    id: 'seed-reset',
    category: 'gameplay',
    title: {
      de: 'Welt-Seed ändern oder Welt sauber neu generieren',
      en: 'Changing the World Seed or Generating a Fresh World',
    },
    summary: {
      de: 'Der Seed (level-seed) wird von Minecraft nur beim allerersten Erzeugen eines neuen Weltordners verwendet.',
      en: 'Minecraft only reads the seed (level-seed) when creating a brand-new world folder for the first time.',
    },
    bullets: {
      de: [
        'Wenn du deinen Seed nachträglich änderst oder eine abgebrochene Welt zurücksetzen willst: Trage in „Server-Einstellungen“ deinen gewünschten „level-seed“ ein und ändere „level-name“ z. B. von „world“ auf „world2“.',
        'Speichere die Einstellungen und starte den Server neu — Minecraft generiert dann sofort eine frische Welt im neuen Ordner.',
        'Deine alte Welt bleibt dabei im vorherigen Ordner erhalten, sodass du jederzeit wieder zurückwechseln kannst.',
      ],
      en: [
        'To apply a new seed or recover from an interrupted first world generation: set your desired "level-seed" in "Server Settings" and change "level-name" from "world" to e.g. "world2".',
        'Save and restart the server — Minecraft will generate a clean new world in that folder.',
        'Your previous world folder remains untouched on disk so you can switch back anytime.',
      ],
    },
  },
  {
    id: 'engines-bedrock',
    category: 'performance',
    title: {
      de: 'Welche Server-Engine passt zum Raspberry Pi? (inkl. Bedrock / GeyserMC)',
      en: 'Which Server Engine Is Best for Raspberry Pi? (incl. Bedrock / GeyserMC)',
    },
    summary: {
      de: 'Auf einem Raspberry Pi zählen sparsamer RAM-Verbrauch und hohe Single-Core-Effizienz — dafür sind Paper, Purpur, Leaf und Fabric ideal.',
      en: 'On a Raspberry Pi, low RAM overhead and single-core efficiency matter most — making Paper, Purpur, Leaf, and Fabric the best picks.',
    },
    bullets: {
      de: [
        'PaperMC, Purpur & Leaf: Die beste Wahl für fast alle Raspberry-Pi-Server. Sparsam mit RAM und CPU, 100 % kompatibel mit normalen Vanilla-Clients und unterstützen Plugins.',
        'Fabric: Ideal, wenn du gezielt leichte Server-Performance-Mods (wie Lithium oder FerriteCore) nutzen möchtest. Große Forge/NeoForge-Modpacks sprengen dagegen meist den RAM eines Raspberry Pi.',
        'Bedrock-Spieler (Konsole, Handy, Tablet): Nutze einen Paper- oder Purpur-Server und installiere das Plugin GeyserMC (plus Floodgate) — damit können Bedrock- und Java-Spieler gemeinsam auf deinem Pi spielen.',
        'Warum kein Folia im Pi-Standard? Folia entfaltet seinen Vorteil erst auf großen Servern mit 16 oder mehr CPU-Kernen und hat viele Plugin-Einschränkungen.',
      ],
      en: [
        'PaperMC, Purpur & Leaf: The best choice for almost every Raspberry Pi server. Low RAM and CPU usage, 100% compatible with standard Vanilla clients, and full plugin support.',
        'Fabric: Great when running lightweight server-side performance mods (like Lithium or FerriteCore). Heavy Forge/NeoForge modpacks usually exceed a Raspberry Pi\'s memory.',
        'Bedrock players (console, mobile, tablet): Run a Paper or Purpur server and add the GeyserMC plugin (plus Floodgate) so Bedrock and Java players can join together.',
        'Why not Folia on Raspberry Pi? Folia only pays off on large hosts with 16+ CPU cores and breaks compatibility with most standard plugins.',
      ],
    },
  },
  {
    id: 'performance',
    category: 'performance',
    title: {
      de: 'Performance & CPU-Last auf dem Raspberry Pi optimieren',
      en: 'Optimizing Performance & CPU Load on Raspberry Pi',
    },
    summary: {
      de: 'Hohe CPU-Last beim Erkunden neuer Gebiete ist auf dem Raspberry Pi normal — mit wenigen Einstellungen läuft der Server deutlich flüssiger und kühler.',
      en: 'High CPU usage while exploring new chunks is normal on a Raspberry Pi — a few settings make the server run much smoother and cooler.',
    },
    bullets: {
      de: [
        'PaperMC statt Vanilla nutzen: PaperMC ist zu 100 % mit normalen Minecraft-Clients kompatibel, verbraucht auf dem Raspberry Pi aber oft 2–3× weniger CPU-Leistung.',
        'Sicht- & Simulationsweite: „view-distance = 8“ und „simulation-distance = 6“ reduzieren die aktiven Chunks um rund 60 % bei kaum sichtbarem Unterschied.',
        'SD-Karte schonen: „sync-chunk-writes = false“ verhindert Mikroruckler beim Speichern der Welt auf der microSD-Karte.',
        'Kühlung beachten: Über 80 °C taktet der Raspberry Pi herunter — ein aktiver Kühler hält die CPU meist unter 55 °C.',
      ],
      en: [
        'Prefer PaperMC over Vanilla: PaperMC works with standard Minecraft clients while cutting CPU usage on Raspberry Pi by 2-3x.',
        'View & simulation distance: "view-distance = 8" and "simulation-distance = 6" cut active ticked chunks by ~60% with barely any visual difference.',
        'Protect your microSD card: "sync-chunk-writes = false" avoids microSD I/O stalls during world saves.',
        'Watch CPU temperature: Above 80 °C the Raspberry Pi throttles — an active cooler usually keeps it below 55 °C.',
      ],
    },
  },
  {
    id: 'multi-instance',
    category: 'performance',
    title: {
      de: 'Mehrere Instanzen gleichzeitig & RAM-Guard',
      en: 'Multiple Instances & RAM Guard',
    },
    summary: {
      de: 'Du kannst beliebig viele Minecraft-Welten anlegen und mehrere davon gleichzeitig auf verschiedenen Ports betreiben.',
      en: 'You can create multiple Minecraft worlds and run several of them simultaneously on different ports.',
    },
    bullets: {
      de: [
        'Automatische Ports: RedBerry vergibt automatisch freie Ports (25565, 25566, 25567 …). Spieler verbinden sich mit „redberry.local:25566“ oder „<Pi-IP>:25566“.',
        'RAM-Guard: Bevor eine Instanz startet, prüft RedBerry ob genug freier RAM plus System-Puffer (Standard: 512 MB, anpassbar unter Einstellungen) vorhanden ist.',
        'Wenn der RAM nicht reicht, zeigt RedBerry einen Dialog an, in dem du direkt eine andere laufende Instanz stoppen kannst.',
      ],
      en: [
        'Automatic ports: RedBerry assigns free ports automatically (25565, 25566, 25567 ...). Players connect using "redberry.local:25566" or "<Pi-IP>:25566".',
        'RAM Guard: Before starting an instance, RedBerry checks available memory plus a safety buffer for Linux (default 512 MB, configurable in Settings).',
        'If memory is tight, a dialog lets you stop another running instance right away.',
      ],
    },
  },
  {
    id: 'network',
    category: 'system',
    title: {
      de: 'Mit Freunden verbinden (Heimnetz & Internet)',
      en: 'Connecting with Friends (LAN & Internet)',
    },
    summary: {
      de: 'Im eigenen WLAN/LAN funktioniert „redberry.local:25565“ oder die lokale IP-Adresse deines Raspberry Pi sofort ohne weitere Einrichtung.',
      en: 'On your home network, "redberry.local:25565" or your Pi\'s local IP works out of the box.',
    },
    bullets: {
      de: [
        'Für Freunde über das Internet: Richte in deinem Router eine Portfreigabe (TCP) nur für deinen Minecraft-Port ein (z. B. 25565 → Raspberry Pi IP).',
        'Wichtig für die Sicherheit: Gib im Router niemals Port 80 des RedBerry-Admin-Panels ungeschützt ins Internet frei!',
        'Aktiviere in „Einstellungen & Updates“ den Passwortschutz, sobald andere Personen im selben Netzwerk Zugriff haben könnten.',
      ],
      en: [
        'Playing over the internet: Forward only your Minecraft TCP port (e.g. 25565 → Raspberry Pi IP) in your router.',
        'Security rule: Never expose port 80 of the RedBerry admin panel directly to the public internet.',
        'Enable password protection under "Settings & Updates" if untrusted devices share your network.',
      ],
    },
  },
  {
    id: 'java-backups',
    category: 'system',
    title: {
      de: 'Java-Versionen (21 & 25) & Welt-Backups',
      en: 'Java Versions (21 & 25) & World Backups',
    },
    summary: {
      de: 'RedBerry kümmert sich automatisch um die richtige Java-Version und bietet integrierte Backups pro Instanz.',
      en: 'RedBerry handles the right Java runtime automatically and includes per-instance backups.',
    },
    bullets: {
      de: [
        'Automatisches Java 25: Minecraft 26.x benötigt Java 25, ältere 1.21.x-Versionen laufen auf Java 21. Fehlt Java 25 auf dem Pi, lädt RedBerry beim ersten Start automatisch Eclipse Temurin 25 (ARM64) herunter.',
        'Backups: Im Tab „Backups“ kannst du jederzeit ein komprimiertes .tar.gz-Archiv deiner Welt erstellen.',
        'Wiederherstellen: Stoppe die Instanz zuerst, bevor du ein Backup wiederherstellst, damit keine Dateien im laufenden Betrieb beschädigt werden.',
      ],
      en: [
        'Automatic Java 25: Minecraft 26.x requires Java 25 while 1.21.x runs on Java 21. If Java 25 is missing on the Pi, RedBerry downloads verified Eclipse Temurin 25 (ARM64) automatically on first start.',
        'Backups: Use the "Backups" tab to create compressed .tar.gz archives of your world and configs anytime.',
        'Restoring: Stop the instance before restoring a backup so open world files stay consistent.',
      ],
    },
  },
  {
    id: 'ota-auth',
    category: 'system',
    title: {
      de: '1-Klick-Updates (OTA) & Passwort vergessen',
      en: '1-Click Updates (OTA) & Forgot Password',
    },
    summary: {
      de: 'Du musst deine SD-Karte für RedBerry-Updates nicht neu flashen — Programmdateien und deine Welten sind strikt getrennt.',
      en: 'You never need to re-flash your SD card for RedBerry updates — app binaries and user data are strictly separated.',
    },
    bullets: {
      de: [
        'Datensicherheit beim Update: RedBerry liegt in /opt/redberry, alle Welten, Einstellungen und Backups liegen in /var/lib/redberry und werden bei Updates niemals überschrieben.',
        'Automatischer Rollback: Schlägt ein Update fehl, stellt der Watchdog beim Neustart automatisch die vorherige Version wieder her.',
        'Admin-Passwort vergessen? Per SSH auf den Pi verbinden und „sudo -u redberry /opt/redberry/redberry --data-dir /var/lib/redberry --reset-auth“ ausführen.',
      ],
      en: [
        'Safe updates: RedBerry binaries live in /opt/redberry, while all worlds, configs and backups live in /var/lib/redberry and are never overwritten.',
        'Automatic rollback: If a new version fails its health check after restart, the watchdog restores the previous binary automatically.',
        'Forgot your admin password? SSH into your Pi and run "sudo -u redberry /opt/redberry/redberry --data-dir /var/lib/redberry --reset-auth".',
      ],
    },
  },
];

const COMMAND_CHEATSHEET: CommandItem[] = [
  {
    cmd: 'gamemode creative <player>',
    desc: { de: 'Spieler sofort in den Kreativmodus setzen', en: 'Switch a player to Creative mode immediately' },
  },
  {
    cmd: 'gamemode survival @a',
    desc: { de: 'Alle aktiven Spieler in den Überlebensmodus setzen', en: 'Switch all online players to Survival mode' },
  },
  {
    cmd: 'op <player>',
    desc: { de: 'Spieler sofort zum Operator (Admin) machen', en: 'Grant operator (admin) permissions to a player' },
  },
  {
    cmd: 'whitelist on / off',
    desc: { de: 'Whitelist live aktivieren oder deaktivieren', en: 'Enable or disable the whitelist live' },
  },
  {
    cmd: 'whitelist add <player>',
    desc: { de: 'Spieler live zur Whitelist hinzufügen', en: 'Add a player to the whitelist live' },
  },
  {
    cmd: 'time set day',
    desc: { de: 'Tageszeit auf Morgen / Tag setzen', en: 'Set world time to morning / day' },
  },
  {
    cmd: 'weather clear',
    desc: { de: 'Regen oder Gewitter sofort beenden', en: 'Clear rain or thunderstorms immediately' },
  },
  {
    cmd: 'difficulty peaceful | easy | normal | hard',
    desc: { de: 'Schwierigkeitsgrad im laufenden Spiel ändern', en: 'Change difficulty while the server is running' },
  },
  {
    cmd: 'save-all',
    desc: { de: 'Welt sofort vollständig auf die SD-Karte speichern', en: 'Force-save the world to disk immediately' },
  },
];

export function HelpView() {
  const { lang, t } = useI18n();
  const [category, setCategory] = useState<WikiCategory>('all');
  const [search, setSearch] = useState('');

  const categories: Array<{ id: WikiCategory; label: string }> = [
    { id: 'all', label: t('help.catAll') },
    { id: 'gameplay', label: t('help.catGameplay') },
    { id: 'players', label: t('help.catPlayers') },
    { id: 'performance', label: t('help.catPerformance') },
    { id: 'system', label: t('help.catSystem') },
  ];

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return WIKI_ARTICLES.filter((a) => {
      if (category !== 'all' && a.category !== category) return false;
      if (!q) return true;
      return (
        a.title[lang].toLowerCase().includes(q) ||
        a.summary[lang].toLowerCase().includes(q) ||
        a.bullets[lang].some((b) => b.toLowerCase().includes(q)) ||
        (a.command && a.command.toLowerCase().includes(q))
      );
    });
  }, [category, search, lang]);

  const filteredCommands = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return COMMAND_CHEATSHEET;
    return COMMAND_CHEATSHEET.filter(
      (c) => c.cmd.toLowerCase().includes(q) || c.desc[lang].toLowerCase().includes(q)
    );
  }, [search, lang]);

  return (
    <>
      <div className="page-header">
        <div className="page-header__title-group">
          <h1>{t('help.title')}</h1>
          <p className="page-subtitle">{t('help.subtitle')}</p>
        </div>
      </div>

      <section className="card" aria-labelledby="wiki-filter-heading">
        <h2 id="wiki-filter-heading" className="sr-only">
          {t('help.searchHeading')}
        </h2>
        <div className="form-field">
          <label htmlFor="wiki-search" className="form-label">
            {t('help.searchLabel')}
          </label>
          <input
            id="wiki-search"
            type="search"
            className="form-input"
            value={search}
            onInput={(e) => setSearch((e.target as HTMLInputElement).value)}
            placeholder={t('help.searchPlaceholder')}
          />
        </div>

        <div className="pill-bar" role="group" aria-label={t('help.categoriesAria')}>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className="pill-btn"
              aria-pressed={category === cat.id}
              onClick={() => setCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      <section className="wiki-list" aria-labelledby="wiki-articles-heading">
        <h2 id="wiki-articles-heading">{t('help.articlesHeading')}</h2>

        {filteredArticles.length === 0 ? (
          <div className="empty-state">
            <h3>{t('help.noResultsTitle')}</h3>
            <p className="empty-state__desc">{t('help.noResultsDesc')}</p>
          </div>
        ) : (
          filteredArticles.map((article, idx) => (
            <details key={article.id} className="card wiki-item" open={idx === 0 && !search}>
              <summary className="wiki-item__summary">
                <span>{article.title[lang]}</span>
              </summary>
              <div className="wiki-item__body">
                <p>{article.summary[lang]}</p>
                <ul className="wiki-bullets">
                  {article.bullets[lang].map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
                {article.command && (
                  <p className="wiki-cmd">
                    <span className="form-hint">{t('help.exampleCommand')}: </span>
                    <code className="mono">{article.command}</code>
                  </p>
                )}
              </div>
            </details>
          ))
        )}
      </section>

      <section className="card" aria-labelledby="wiki-commands-heading">
        <h2 id="wiki-commands-heading">{t('help.commandsHeading')}</h2>
        <p className="form-hint">{t('help.commandsHint')}</p>
        <div className="table-wrap">
          <table className="data-table">
            <caption>{t('help.commandsCaption')}</caption>
            <thead>
              <tr>
                <th scope="col">{t('help.colCommand')}</th>
                <th scope="col">{t('help.colDescription')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredCommands.map((item) => (
                <tr key={item.cmd}>
                  <td>
                    <code className="mono">{item.cmd}</code>
                  </td>
                  <td>{item.desc[lang]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
