import type { HelpContent } from './types';

export const helpEn: HelpContent = {
  articles: {
    gamemode: {
      title: 'Switching Survival to Creative (and vice versa)',
      summary:
        'In Minecraft, changing "gamemode" in Server Settings only affects new players by default. Players who already joined keep their saved gamemode.',
      bullets: [
        'Right away while running (no restart): In the "Console & Status" tab, run "gamemode creative <PlayerName>" (or "gamemode creative @a" for everyone online).',
        'Permanent for all players on join: In "Server Settings", set "gamemode" to "creative" AND enable "force-gamemode", then save and restart the server.',
        'Switch in-game via chat: Add yourself under "Players & Lists → Operators (ops)" so you can run "/gamemode creative" or "/gamemode survival" directly in chat.',
      ],
    },
    'whitelist-ops': {
      title: 'Managing Whitelist, Operators (OP) & Bans',
      summary:
        'New RedBerry instances start with the whitelist disabled so friends on your network can join immediately.',
      bullets: [
        'Toggle whitelist live: Under "Players & Lists → Whitelist", use the "Enable whitelist" checkbox at the top. If the server is running, it takes effect immediately without restarting.',
        'Operators (OP): Level 4 grants full admin permissions (including /stop and /op). Level 2 is enough for /gamemode, /tp, and /give.',
        'Banned players & IPs: Stored in banned-players.json and banned-ips.json. You can also run "ban <Player>" or "pardon <Player>" directly in the live console.',
      ],
    },
    'seed-reset': {
      title: 'Changing the World Seed or Generating a Fresh World',
      summary:
        'Minecraft only reads the seed (level-seed) when creating a brand-new world folder for the first time.',
      bullets: [
        'To apply a new seed or recover from an interrupted first world generation: set your desired "level-seed" in "Server Settings" and change "level-name" from "world" to e.g. "world2".',
        'Save and restart the server — Minecraft will generate a clean new world in that folder.',
        'Your previous world folder remains untouched on disk so you can switch back anytime.',
      ],
    },
    'engines-bedrock': {
      title: 'Which Server Engine Is Best for Raspberry Pi? (incl. Bedrock / GeyserMC)',
      summary:
        'On a Raspberry Pi, low RAM overhead and single-core efficiency matter most — making Paper, Purpur, Leaf, and Fabric the best picks.',
      bullets: [
        'PaperMC, Purpur & Leaf: The best choice for almost every Raspberry Pi server. Low RAM and CPU usage, 100% compatible with standard Vanilla clients, and full plugin support.',
        'Fabric: Great when running lightweight server-side performance mods (like Lithium or FerriteCore). Heavy Forge/NeoForge modpacks usually exceed a Raspberry Pi’s memory.',
        'Bedrock players (console, mobile, tablet): Run a Paper or Purpur server and add the GeyserMC plugin (plus Floodgate) so Bedrock and Java players can join together.',
        'Why not Folia on Raspberry Pi? Folia only pays off on large hosts with 16+ CPU cores and breaks compatibility with most standard plugins.',
      ],
    },
    performance: {
      title: 'Optimizing Performance & CPU Load on Raspberry Pi',
      summary:
        'High CPU usage while exploring new chunks is normal on a Raspberry Pi — a few settings make the server run much smoother and cooler.',
      bullets: [
        'Prefer PaperMC over Vanilla: PaperMC works with standard Minecraft clients while cutting CPU usage on Raspberry Pi by 2–3×.',
        'View & simulation distance: "view-distance = 8" and "simulation-distance = 6" cut active ticked chunks by ~60% with barely any visual difference.',
        'Protect your microSD card: "sync-chunk-writes = false" avoids microSD I/O stalls during world saves.',
        'Watch CPU temperature: Above 80 °C the Raspberry Pi throttles — an active cooler usually keeps it below 55 °C.',
      ],
    },
    'multi-instance': {
      title: 'Multiple Instances & RAM Guard',
      summary:
        'You can create multiple Minecraft worlds and run several of them simultaneously on different ports.',
      bullets: [
        'Automatic ports: RedBerry assigns free ports automatically (25565, 25566, 25567 …). Players connect using "redberry.local:25566" or "<Pi-IP>:25566".',
        'RAM Guard: Before starting an instance, RedBerry checks available memory plus a safety buffer for Linux (default 512 MB, configurable in Settings).',
        'If memory is tight, a dialog lets you stop another running instance right away.',
      ],
    },
    network: {
      title: 'Connecting with Friends (LAN & Internet)',
      summary:
        'On your home network, "redberry.local:25565" or your Pi’s local IP works out of the box.',
      bullets: [
        'Playing over the internet: Forward only your Minecraft TCP port (e.g. 25565 → Raspberry Pi IP) in your router.',
        'Security rule: Never expose port 80 of the RedBerry admin panel directly to the public internet.',
        'Enable password protection under "Settings & Updates" if untrusted devices share your network.',
      ],
    },
    'java-backups': {
      title: 'Java Versions (21 & 25) & World Backups',
      summary:
        'RedBerry handles the right Java runtime automatically and includes per-instance backups.',
      bullets: [
        'Automatic Java 25: Minecraft 26.x requires Java 25 while 1.21.x runs on Java 21. If Java 25 is missing on the Pi, RedBerry downloads verified Eclipse Temurin 25 (ARM64) automatically on first start.',
        'Backups: Use the "Backups" tab to create compressed .tar.gz archives of your world and configs anytime.',
        'Restoring: Stop the instance before restoring a backup so open world files stay consistent.',
      ],
    },
    'ota-auth': {
      title: '1-Click Updates (OTA) & Forgot Password',
      summary:
        'You never need to re-flash your SD card for RedBerry updates — app binaries and user data are strictly separated.',
      bullets: [
        'Safe updates: RedBerry binaries live in /opt/redberry, while all worlds, configs and backups live in /var/lib/redberry and are never overwritten.',
        'Automatic rollback: If a new version fails its health check after restart, the watchdog restores the previous binary automatically.',
        'Forgot your admin password? SSH into your Pi and run "sudo -u redberry /opt/redberry/redberry --data-dir /var/lib/redberry --reset-auth".',
      ],
    },
  },
  commands: {
    'gamemode-creative': 'Switch a player to Creative mode immediately',
    'gamemode-survival': 'Switch all online players to Survival mode',
    op: 'Grant operator (admin) permissions to a player',
    'whitelist-toggle': 'Enable or disable the whitelist live',
    'whitelist-add': 'Add a player to the whitelist live',
    'time-day': 'Set world time to morning / day',
    'weather-clear': 'Clear rain or thunderstorms immediately',
    difficulty: 'Change difficulty while the server is running',
    'save-all': 'Force-save the world to disk immediately',
  },
};
