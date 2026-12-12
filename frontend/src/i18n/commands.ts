import type { Lang } from './index';

export interface CommandText {
  title: string;
  description: string;
}

export type CommandTextMap = Record<string, CommandText>;

const en: CommandTextMap = {
  'time-day': {
    title: 'Set time to day',
    description: 'Sets the world time to morning (07:00 / 1000 ticks).',
  },
  'time-noon': {
    title: 'Set time to noon',
    description: 'Sets the sun directly overhead at midday (12:00 / 6000 ticks).',
  },
  'time-sunset': {
    title: 'Set time to sunset',
    description: 'Moves the world time to dusk as the sun sets (18:00 / 12000 ticks).',
  },
  'time-night': {
    title: 'Set time to night',
    description: 'Sets the world time to nightfall when hostile mobs begin spawning (19:00 / 13000 ticks).',
  },
  'time-midnight': {
    title: 'Set time to midnight',
    description: 'Sets the world time to the middle of the night (00:00 / 18000 ticks).',
  },
  'time-add': {
    title: 'Advance time (+1000 ticks)',
    description: 'Advances the current world clock by 1000 ticks (about 1 in-game hour).',
  },
  'daylight-off': {
    title: 'Freeze daylight cycle',
    description: 'Stops the sun and moon from moving so the current time of day stays fixed.',
  },
  'daylight-on': {
    title: 'Resume daylight cycle',
    description: 'Re-enables the normal day and night progression.',
  },
  'weather-clear': {
    title: 'Clear weather',
    description: 'Stops rain and thunderstorms and sets sunny skies.',
  },
  'weather-rain': {
    title: 'Start rain',
    description: 'Starts rain (or snow in cold biomes) across the world.',
  },
  'weather-thunder': {
    title: 'Start thunderstorm',
    description: 'Starts a thunderstorm with lightning and dark skies.',
  },
  'weather-cycle-off': {
    title: 'Lock weather',
    description: 'Prevents the weather from changing automatically.',
  },
  'weather-cycle-on': {
    title: 'Resume weather cycle',
    description: 'Allows the weather to change naturally over time again.',
  },
  'gm-survival': {
    title: 'Survival mode (all players)',
    description: 'Switches all online players to Survival mode with health and hunger.',
  },
  'gm-creative': {
    title: 'Creative mode (all players)',
    description: 'Switches all online players to Creative mode with flight and unlimited blocks.',
  },
  'gm-adventure': {
    title: 'Adventure mode (all players)',
    description: 'Switches all online players to Adventure mode (restricted block breaking).',
  },
  'gm-spectator': {
    title: 'Spectator mode (player)',
    description: 'Puts the specified player into Spectator mode to fly through blocks invisibly.',
  },
  'diff-peaceful': {
    title: 'Difficulty: Peaceful',
    description: 'Removes hostile mobs and regenerates player health automatically.',
  },
  'diff-easy': {
    title: 'Difficulty: Easy',
    description: 'Hostile mobs spawn but deal reduced damage; hunger cannot kill players.',
  },
  'diff-normal': {
    title: 'Difficulty: Normal',
    description: 'Standard Minecraft combat and survival difficulty.',
  },
  'diff-hard': {
    title: 'Difficulty: Hard',
    description: 'Increased mob damage; zombies can break wooden doors and starvation can kill.',
  },
  'keep-inv-on': {
    title: 'Keep inventory on death',
    description: 'Players keep all items and experience when they die.',
  },
  'keep-inv-off': {
    title: 'Drop inventory on death',
    description: 'Restores default behavior where players drop items and XP upon death.',
  },
  'mob-grief-off': {
    title: 'Disable mob griefing',
    description: 'Prevents Creepers, Endermen, and other mobs from destroying or altering blocks.',
  },
  'pvp-off': {
    title: 'Disable PvP',
    description: 'Prevents players from damaging each other in combat.',
  },
  list: {
    title: 'List online players',
    description: 'Prints the current player count and all connected player names in the console.',
  },
  say: {
    title: 'Broadcast server message',
    description: 'Sends a visible [Server] announcement to every online player in chat.',
  },
  tp: {
    title: 'Teleport player',
    description: 'Teleports <player> to another player or coordinates (<target>).',
  },
  'give-diamonds': {
    title: 'Give 16 diamonds',
    description: 'Places 16 diamonds directly into the target player’s inventory.',
  },
  'xp-add': {
    title: 'Grant 10 XP levels',
    description: 'Adds 10 experience levels to the specified player.',
  },
  'effect-nightvision': {
    title: 'Grant Night Vision (5 min)',
    description: 'Applies the Night Vision status effect to a player for 300 seconds.',
  },
  op: {
    title: 'Grant operator status',
    description: 'Gives a player server administrator permissions (adds to ops.json).',
  },
  deop: {
    title: 'Revoke operator status',
    description: 'Removes administrator permissions from a player.',
  },
  kick: {
    title: 'Kick player',
    description: 'Disconnects a player from the server immediately with an optional reason.',
  },
  ban: {
    title: 'Ban player',
    description: 'Permanently blocks a player from joining the server with a reason.',
  },
  pardon: {
    title: 'Unban player',
    description: 'Removes a player from the ban list so they can join again.',
  },
  'save-all': {
    title: 'Save world now',
    description: 'Immediately flushes all loaded chunks and player data to disk.',
  },
  seed: {
    title: 'Show world seed',
    description: 'Displays the numeric world generation seed in the console.',
  },
  setworldspawn: {
    title: 'Set world spawn',
    description: 'Sets the default spawn point for new players to the current coordinates.',
  },
  'whitelist-on': {
    title: 'Enable whitelist',
    description: 'Restricts server access so only whitelisted players and operators can join.',
  },
  'whitelist-off': {
    title: 'Disable whitelist',
    description: 'Allows any player to join the server without being on the whitelist.',
  },
  'whitelist-reload': {
    title: 'Reload whitelist',
    description: 'Reloads whitelist.json from disk without restarting the server.',
  },
  'kill-items': {
    title: 'Clear dropped items',
    description: 'Removes all loose items lying on the ground to reduce server lag.',
  },
  tps: {
    title: 'Show server TPS',
    description: 'Displays ticks-per-second (1m, 5m, 15m) to inspect server performance.',
  },
  plugins: {
    title: 'List installed plugins',
    description: 'Lists all loaded plugins and whether they are enabled or disabled.',
  },
};

const de: CommandTextMap = {
  'time-day': {
    title: 'Zeit auf Tag setzen',
    description: 'Setzt die Weltzeit auf Morgen (07:00 Uhr / 1000 Ticks).',
  },
  'time-noon': {
    title: 'Zeit auf Mittag setzen',
    description: 'Setzt die Sonne direkt in den Zenit (12:00 Uhr / 6000 Ticks).',
  },
  'time-sunset': {
    title: 'Zeit auf Sonnenuntergang',
    description: 'Stellt die Weltzeit auf die Abenddämmerung (18:00 Uhr / 12000 Ticks).',
  },
  'time-night': {
    title: 'Zeit auf Nacht setzen',
    description: 'Setzt die Weltzeit auf Nachtbeginn, wenn Monster spawnen (19:00 Uhr / 13000 Ticks).',
  },
  'time-midnight': {
    title: 'Zeit auf Mitternacht setzen',
    description: 'Setzt die Weltzeit genau auf Mitternacht (00:00 Uhr / 18000 Ticks).',
  },
  'time-add': {
    title: 'Zeit vorspulen (+1000 Ticks)',
    description: 'Spult die Spieluhr um 1000 Ticks vor (ca. 1 Stunde im Spiel).',
  },
  'daylight-off': {
    title: 'Tag-Nacht-Zyklus pausieren',
    description: 'Hält Sonne und Mond an, sodass die aktuelle Tageszeit eingefroren bleibt.',
  },
  'daylight-on': {
    title: 'Tag-Nacht-Zyklus fortsetzen',
    description: 'Aktiviert den normalen Ablauf von Tag und Nacht wieder.',
  },
  'weather-clear': {
    title: 'Klares Wetter',
    description: 'Beendet Regen und Gewitter und sorgt für sonnigen Himmel.',
  },
  'weather-rain': {
    title: 'Regen starten',
    description: 'Startet Regen (bzw. Schnee in kalten Biomen) in der gesamten Welt.',
  },
  'weather-thunder': {
    title: 'Gewitter starten',
    description: 'Startet ein Gewitter mit Blitzen und dunklem Himmel.',
  },
  'weather-cycle-off': {
    title: 'Wetter feststellen',
    description: 'Verhindert automatische Wetterwechsel in der Welt.',
  },
  'weather-cycle-on': {
    title: 'Wetterzyklus fortsetzen',
    description: 'Erlaubt wieder natürliche Wetterwechsel im Spiel.',
  },
  'gm-survival': {
    title: 'Überlebensmodus (alle)',
    description: 'Versetzt alle Spieler in den Survival-Modus mit Lebens- und Hungeranzeige.',
  },
  'gm-creative': {
    title: 'Kreativmodus (alle)',
    description: 'Versetzt alle Spieler in den Kreativmodus mit Fliegen und unbegrenzten Blöcken.',
  },
  'gm-adventure': {
    title: 'Abenteuermodus (alle)',
    description: 'Versetzt alle Spieler in den Abenteuermodus (eingeschränktes Abbauen).',
  },
  'gm-spectator': {
    title: 'Zuschauermodus (Spieler)',
    description: 'Versetzt den angegebenen Spieler in den unsichtbaren Zuschauermodus.',
  },
  'diff-peaceful': {
    title: 'Schwierigkeit: Friedlich',
    description: 'Entfernt feindliche Monster und regeneriert Lebenspunkte automatisch.',
  },
  'diff-easy': {
    title: 'Schwierigkeit: Einfach',
    description: 'Monster verursachen weniger Schaden; Verhungern ist nicht tödlich.',
  },
  'diff-normal': {
    title: 'Schwierigkeit: Normal',
    description: 'Standard-Schwierigkeitsgrad für reguläres Minecraft-Gameplay.',
  },
  'diff-hard': {
    title: 'Schwierigkeit: Schwer',
    description: 'Höherer Monsterschaden; Zombies können Holztüren aufbrechen.',
  },
  'keep-inv-on': {
    title: 'Inventar beim Tod behalten',
    description: 'Spieler behalten nach dem Tod alle Gegenstände und Erfahrungspunkte.',
  },
  'keep-inv-off': {
    title: 'Inventar beim Tod verlieren',
    description: 'Standardverhalten: Spieler lassen Gegenstände und XP beim Tod fallen.',
  },
  'mob-grief-off': {
    title: 'Mob-Griefing deaktivieren',
    description: 'Verhindert, dass Creeper, Endermen oder andere Mobs Blöcke zerstören.',
  },
  'pvp-off': {
    title: 'PvP deaktivieren',
    description: 'Verhindert, dass sich Spieler gegenseitig Schaden zufügen können.',
  },
  list: {
    title: 'Online-Spieler anzeigen',
    description: 'Zeigt die Anzahl und Namen aller aktuell verbundenen Spieler an.',
  },
  say: {
    title: 'Server-Nachricht senden',
    description: 'Sendet eine sichtbare [Server]-Durchsage an alle Spieler im Chat.',
  },
  tp: {
    title: 'Spieler teleportieren',
    description: 'Teleportiert <player> zu einem anderen Spieler oder Zielkoordinaten (<target>).',
  },
  'give-diamonds': {
    title: '16 Diamanten geben',
    description: 'Legt dem Zielspieler direkt 16 Diamanten ins Inventar.',
  },
  'xp-add': {
    title: '10 XP-Level geben',
    description: 'Fügt dem angegebenen Spieler 10 Erfahrungsstufen hinzu.',
  },
  'effect-nightvision': {
    title: 'Nachtsicht geben (5 Min.)',
    description: 'Gibt einem Spieler den Effekt Nachtsicht für 300 Sekunden.',
  },
  op: {
    title: 'Operator-Rechte vergeben',
    description: 'Gibt einem Spieler volle Administratorrechte auf dem Server.',
  },
  deop: {
    title: 'Operator-Rechte entziehen',
    description: 'Entfernt die Administratorrechte eines Spielers.',
  },
  kick: {
    title: 'Spieler kicken',
    description: 'Trennt einen Spieler sofort mit optionalem Grund vom Server.',
  },
  ban: {
    title: 'Spieler bannen',
    description: 'Sperrt einen Spieler dauerhaft vom Server mit Angabe eines Grundes.',
  },
  pardon: {
    title: 'Spieler entbannen',
    description: 'Hebt die Sperre eines gebannten Spielers wieder auf.',
  },
  'save-all': {
    title: 'Welt sofort speichern',
    description: 'Speichert alle geladenen Chunks und Spielerdaten sofort auf die Festplatte.',
  },
  seed: {
    title: 'Welt-Seed anzeigen',
    description: 'Gibt den numerischen Startwert (Seed) der Welt in der Konsole aus.',
  },
  setworldspawn: {
    title: 'Welt-Spawnpunkt setzen',
    description: 'Legt den Standard-Spawnpunkt für neue Spieler neu fest.',
  },
  'whitelist-on': {
    title: 'Whitelist aktivieren',
    description: 'Nur Spieler auf der Whitelist (und Operatoren) dürfen dem Server beitreten.',
  },
  'whitelist-off': {
    title: 'Whitelist deaktivieren',
    description: 'Erlaubt allen Spielern den Beitritt ohne Whitelist-Eintrag.',
  },
  'whitelist-reload': {
    title: 'Whitelist neu laden',
    description: 'Lädt die Datei whitelist.json ohne Server-Neustart neu ein.',
  },
  'kill-items': {
    title: 'Herumliegende Items löschen',
    description: 'Entfernt alle gedroppten Items auf dem Boden zur Lag-Reduzierung.',
  },
  tps: {
    title: 'Server-TPS anzeigen',
    description: 'Zeigt die Ticks pro Sekunde (1m, 5m, 15m) zur Performance-Prüfung.',
  },
  plugins: {
    title: 'Plugins auflisten',
    description: 'Listet alle geladenen Server-Plugins und deren Status auf.',
  },
};

const it: CommandTextMap = {
  'time-day': {
    title: 'Imposta giorno',
    description: 'Imposta l’orario del mondo al mattino (07:00 / 1000 tick).',
  },
  'time-noon': {
    title: 'Imposta mezzogiorno',
    description: 'Porta il sole allo zenit a mezzogiorno (12:00 / 6000 tick).',
  },
  'time-sunset': {
    title: 'Imposta tramonto',
    description: 'Imposta l’orario al crepuscolo del tramonto (18:00 / 12000 tick).',
  },
  'time-night': {
    title: 'Imposta notte',
    description: 'Imposta l’inizio della notte quando compaiono i mob ostili (19:00 / 13000 tick).',
  },
  'time-midnight': {
    title: 'Imposta mezzanotte',
    description: 'Imposta l’orario del mondo esattamente a mezzanotte (00:00 / 18000 tick).',
  },
  'time-add': {
    title: 'Avanza il tempo (+1000 tick)',
    description: 'Fa avanzare l’orologio del mondo di 1000 tick (circa 1 ora di gioco).',
  },
  'daylight-off': {
    title: 'Blocca ciclo giorno/notte',
    description: 'Ferma il movimento di sole e luna mantenendo fissa l’ora attuale.',
  },
  'daylight-on': {
    title: 'Riprendi ciclo giorno/notte',
    description: 'Riattiva il normale scorrere del giorno e della notte.',
  },
  'weather-clear': {
    title: 'Tempo sereno',
    description: 'Ferma pioggia e temporali e riporta il cielo sereno.',
  },
  'weather-rain': {
    title: 'Avvia pioggia',
    description: 'Avvia la pioggia (o la neve nei biomi freddi) in tutto il mondo.',
  },
  'weather-thunder': {
    title: 'Avvia temporale',
    description: 'Avvia un temporale con fulmini e cielo scuro.',
  },
  'weather-cycle-off': {
    title: 'Blocca meteo',
    description: 'Impedisce al meteo di cambiare automaticamente.',
  },
  'weather-cycle-on': {
    title: 'Riprendi ciclo meteo',
    description: 'Consente nuovamente i cambiamenti meteorologici naturali.',
  },
  'gm-survival': {
    title: 'Modalità Sopravvivenza (tutti)',
    description: 'Imposta tutti i giocatori online in modalità Sopravvivenza.',
  },
  'gm-creative': {
    title: 'Modalità Creativa (tutti)',
    description: 'Imposta tutti i giocatori online in modalità Creativa con volo e blocchi illimitati.',
  },
  'gm-adventure': {
    title: 'Modalità Avventura (tutti)',
    description: 'Imposta tutti i giocatori online in modalità Avventura.',
  },
  'gm-spectator': {
    title: 'Modalità Spettatore (giocatore)',
    description: 'Mette il giocatore specificato in modalità Spettatore invisibile.',
  },
  'diff-peaceful': {
    title: 'Difficoltà: Pacifica',
    description: 'Rimuove i mob ostili e rigenera automaticamente la salute.',
  },
  'diff-easy': {
    title: 'Difficoltà: Facile',
    description: 'I mob infliggono meno danni e la fame non uccide i giocatori.',
  },
  'diff-normal': {
    title: 'Difficoltà: Normale',
    description: 'Difficoltà standard di Minecraft per combattimento e sopravvivenza.',
  },
  'diff-hard': {
    title: 'Difficoltà: Difficile',
    description: 'Danni dei mob aumentati; gli zombie possono sfondare le porte di legno.',
  },
  'keep-inv-on': {
    title: 'Mantieni inventario alla morte',
    description: 'I giocatori mantengono oggetti ed esperienza quando muoiono.',
  },
  'keep-inv-off': {
    title: 'Perdi inventario alla morte',
    description: 'Ripristina il comportamento predefinito alla morte del giocatore.',
  },
  'mob-grief-off': {
    title: 'Disattiva mob griefing',
    description: 'Impedisce a Creeper, Enderman e altri mob di distruggere o spostare blocchi.',
  },
  'pvp-off': {
    title: 'Disattiva PvP',
    description: 'Impedisce ai giocatori di infliggersi danni a vicenda.',
  },
  list: {
    title: 'Elenca giocatori online',
    description: 'Mostra nella console il numero e i nomi dei giocatori connessi.',
  },
  say: {
    title: 'Invia annuncio server',
    description: 'Invia un messaggio [Server] visibile a tutti i giocatori in chat.',
  },
  tp: {
    title: 'Teletrasporta giocatore',
    description: 'Teletrasporta <player> verso un altro giocatore o coordinate (<target>).',
  },
  'give-diamonds': {
    title: 'Dai 16 diamanti',
    description: 'Aggiunge 16 diamanti direttamente nell’inventario del giocatore.',
  },
  'xp-add': {
    title: 'Aggiungi 10 livelli XP',
    description: 'Assegna 10 livelli di esperienza al giocatore indicato.',
  },
  'effect-nightvision': {
    title: 'Visione notturna (5 min)',
    description: 'Applica l’effetto Visione notturna a un giocatore per 300 secondi.',
  },
  op: {
    title: 'Assegna operatore',
    description: 'Concede i privilegi di amministratore del server a un giocatore.',
  },
  deop: {
    title: 'Revoca operatore',
    description: 'Rimuove i privilegi di amministratore da un giocatore.',
  },
  kick: {
    title: 'Espelli giocatore',
    description: 'Disconnette subito un giocatore dal server con un motivo opzionale.',
  },
  ban: {
    title: 'Banna giocatore',
    description: 'Blocca permanentemente l’accesso di un giocatore al server.',
  },
  pardon: {
    title: 'Sbanna giocatore',
    description: 'Rimuove un giocatore dalla lista dei bannati.',
  },
  'save-all': {
    title: 'Salva mondo ora',
    description: 'Salva immediatamente su disco tutti i chunk caricati e i dati dei giocatori.',
  },
  seed: {
    title: 'Mostra seed del mondo',
    description: 'Visualizza nella console il seed numerico di generazione del mondo.',
  },
  setworldspawn: {
    title: 'Imposta spawn del mondo',
    description: 'Imposta il punto di spawn predefinito per i nuovi giocatori.',
  },
  'whitelist-on': {
    title: 'Attiva whitelist',
    description: 'Consente l’accesso solo ai giocatori in whitelist e agli operatori.',
  },
  'whitelist-off': {
    title: 'Disattiva whitelist',
    description: 'Consente a qualsiasi giocatore di entrare senza whitelist.',
  },
  'whitelist-reload': {
    title: 'Ricarica whitelist',
    description: 'Ricarica whitelist.json dal disco senza riavviare il server.',
  },
  'kill-items': {
    title: 'Elimina oggetti a terra',
    description: 'Rimuove tutti gli oggetti caduti a terra per ridurre il lag.',
  },
  tps: {
    title: 'Mostra TPS del server',
    description: 'Mostra i tick al secondo (1m, 5m, 15m) per verificare le prestazioni.',
  },
  plugins: {
    title: 'Elenca plugin installati',
    description: 'Mostra tutti i plugin caricati e il loro stato.',
  },
};

const es: CommandTextMap = {
  'time-day': {
    title: 'Poner de día',
    description: 'Establece la hora del mundo en la mañana (07:00 / 1000 ticks).',
  },
  'time-noon': {
    title: 'Poner mediodía',
    description: 'Coloca el sol en lo más alto al mediodía (12:00 / 6000 ticks).',
  },
  'time-sunset': {
    title: 'Poner atardecer',
    description: 'Cambia la hora del mundo al anochecer (18:00 / 12000 ticks).',
  },
  'time-night': {
    title: 'Poner de noche',
    description: 'Establece el inicio de la noche cuando aparecen mobs hostiles (19:00 / 13000 ticks).',
  },
  'time-midnight': {
    title: 'Poner medianoche',
    description: 'Establece la hora del mundo exactamente a medianoche (00:00 / 18000 ticks).',
  },
  'time-add': {
    title: 'Avanzar tiempo (+1000 ticks)',
    description: 'Adelanta el reloj del mundo 1000 ticks (aprox. 1 hora de juego).',
  },
  'daylight-off': {
    title: 'Congelar ciclo solar',
    description: 'Detiene el movimiento del sol y la luna dejando fija la hora actual.',
  },
  'daylight-on': {
    title: 'Reanudar ciclo solar',
    description: 'Reactiva el paso normal del día y la noche.',
  },
  'weather-clear': {
    title: 'Clima despejado',
    description: 'Detiene la lluvia y las tormentas dejando el cielo despejado.',
  },
  'weather-rain': {
    title: 'Iniciar lluvia',
    description: 'Comienza a llover (o nevar en biomas fríos) en todo el mundo.',
  },
  'weather-thunder': {
    title: 'Iniciar tormenta',
    description: 'Activa una tormenta eléctrica con rayos y cielo oscuro.',
  },
  'weather-cycle-off': {
    title: 'Bloquear clima',
    description: 'Impide que el clima cambie automáticamente.',
  },
  'weather-cycle-on': {
    title: 'Reanudar ciclo climático',
    description: 'Permite nuevamente cambios naturales del clima.',
  },
  'gm-survival': {
    title: 'Modo Supervivencia (todos)',
    description: 'Cambia a todos los jugadores conectados a modo Supervivencia.',
  },
  'gm-creative': {
    title: 'Modo Creativo (todos)',
    description: 'Cambia a todos los jugadores a modo Creativo con vuelo y bloques ilimitados.',
  },
  'gm-adventure': {
    title: 'Modo Aventura (todos)',
    description: 'Cambia a todos los jugadores conectados a modo Aventura.',
  },
  'gm-spectator': {
    title: 'Modo Espectador (jugador)',
    description: 'Coloca al jugador indicado en modo Espectador invisible.',
  },
  'diff-peaceful': {
    title: 'Dificultad: Pacífica',
    description: 'Elimina mobs hostiles y regenera la salud automáticamente.',
  },
  'diff-easy': {
    title: 'Dificultad: Fácil',
    description: 'Los mobs hacen menos daño y el hambre no mata a los jugadores.',
  },
  'diff-normal': {
    title: 'Dificultad: Normal',
    description: 'Dificultad estándar de Minecraft para combate y supervivencia.',
  },
  'diff-hard': {
    title: 'Dificultad: Difícil',
    description: 'Mayor daño de mobs; los zombis pueden romper puertas de madera.',
  },
  'keep-inv-on': {
    title: 'Conservar inventario al morir',
    description: 'Los jugadores conservan sus objetos y experiencia al morir.',
  },
  'keep-inv-off': {
    title: 'Soltar inventario al morir',
    description: 'Restaura el comportamiento normal al morir.',
  },
  'mob-grief-off': {
    title: 'Desactivar mob griefing',
    description: 'Evita que Creepers, Endermen y otros mobs destruyan o muevan bloques.',
  },
  'pvp-off': {
    title: 'Desactivar PvP',
    description: 'Impide que los jugadores puedan hacerse daño entre sí.',
  },
  list: {
    title: 'Listar jugadores conectados',
    description: 'Muestra en la consola la cantidad y nombres de los jugadores en línea.',
  },
  say: {
    title: 'Enviar anuncio del servidor',
    description: 'Envía un mensaje [Server] visible para todos los jugadores en el chat.',
  },
  tp: {
    title: 'Teletransportar jugador',
    description: 'Teletransporta a <player> hacia otro jugador o coordenadas (<target>).',
  },
  'give-diamonds': {
    title: 'Dar 16 diamantes',
    description: 'Entrega 16 diamantes directamente al inventario del jugador.',
  },
  'xp-add': {
    title: 'Dar 10 niveles de XP',
    description: 'Añade 10 niveles de experiencia al jugador especificado.',
  },
  'effect-nightvision': {
    title: 'Visión nocturna (5 min)',
    description: 'Aplica el efecto de Visión nocturna a un jugador durante 300 segundos.',
  },
  op: {
    title: 'Dar permisos de operador',
    description: 'Otorga permisos de administrador del servidor a un jugador.',
  },
  deop: {
    title: 'Quitar permisos de operador',
    description: 'Revoca los permisos de administrador de un jugador.',
  },
  kick: {
    title: 'Expulsar jugador',
    description: 'Desconecta inmediatamente a un jugador del servidor con un motivo.',
  },
  ban: {
    title: 'Banear jugador',
    description: 'Bloquea permanentemente el acceso de un jugador al servidor.',
  },
  pardon: {
    title: 'Desbanear jugador',
    description: 'Elimina a un jugador de la lista de baneados.',
  },
  'save-all': {
    title: 'Guardar mundo ahora',
    description: 'Guarda inmediatamente en disco todos los chunks y datos de jugadores.',
  },
  seed: {
    title: 'Mostrar semilla del mundo',
    description: 'Muestra en la consola la semilla numérica de generación del mundo.',
  },
  setworldspawn: {
    title: 'Establecer punto de aparición',
    description: 'Define el punto de aparición predeterminado para nuevos jugadores.',
  },
  'whitelist-on': {
    title: 'Activar lista blanca',
    description: 'Restringe el acceso solo a jugadores en la whitelist y operadores.',
  },
  'whitelist-off': {
    title: 'Desactivar lista blanca',
    description: 'Permite que cualquier jugador entre sin estar en la whitelist.',
  },
  'whitelist-reload': {
    title: 'Recargar lista blanca',
    description: 'Vuelve a cargar whitelist.json desde el disco sin reiniciar el servidor.',
  },
  'kill-items': {
    title: 'Limpiar objetos del suelo',
    description: 'Elimina todos los objetos tirados en el suelo para reducir el lag.',
  },
  tps: {
    title: 'Mostrar TPS del servidor',
    description: 'Muestra los ticks por segundo (1m, 5m, 15m) para revisar el rendimiento.',
  },
  plugins: {
    title: 'Listar plugins instalados',
    description: 'Muestra todos los plugins cargados y si están activos o no.',
  },
};

const ru: CommandTextMap = {
  'time-day': {
    title: 'Установить день',
    description: 'Устанавливает утреннее время в мире (07:00 / 1000 тиков).',
  },
  'time-noon': {
    title: 'Установить полдень',
    description: 'Устанавливает солнце в зените (12:00 / 6000 тиков).',
  },
  'time-sunset': {
    title: 'Установить закат',
    description: 'Переводит время мира на сумерки и закат (18:00 / 12000 тиков).',
  },
  'time-night': {
    title: 'Установить ночь',
    description: 'Устанавливает начало ночи, когда появляются враждебные мобы (19:00 / 13000 тиков).',
  },
  'time-midnight': {
    title: 'Установить полночь',
    description: 'Устанавливает время мира ровно на полночь (00:00 / 18000 тиков).',
  },
  'time-add': {
    title: 'Промотать время (+1000 тиков)',
    description: 'Продвигает игровые часы на 1000 тиков вперёд (около 1 игрового часа).',
  },
  'daylight-off': {
    title: 'Остановить смену дня и ночи',
    description: 'Замораживает движение солнца и луны на текущем времени суток.',
  },
  'daylight-on': {
    title: 'Возобновить смену дня и ночи',
    description: 'Возвращает обычный цикл смены дня и ночи.',
  },
  'weather-clear': {
    title: 'Ясная погода',
    description: 'Прекращает дождь и грозу, устанавливая ясное небо.',
  },
  'weather-rain': {
    title: 'Включить дождь',
    description: 'Запускает дождь (или снег в холодных биомах) по всему миру.',
  },
  'weather-thunder': {
    title: 'Включить грозу',
    description: 'Запускает грозу с молниями и тёмным небом.',
  },
  'weather-cycle-off': {
    title: 'Зафиксировать погоду',
    description: 'Запрещает автоматическую смену погоды в мире.',
  },
  'weather-cycle-on': {
    title: 'Возобновить цикл погоды',
    description: 'Снова разрешает естественную смену погоды.',
  },
  'gm-survival': {
    title: 'Режим выживания (все)',
    description: 'Переключает всех игроков онлайн в режим выживания.',
  },
  'gm-creative': {
    title: 'Творческий режим (все)',
    description: 'Переключает всех игроков онлайн в творческий режим с полётом и бесконечными блоками.',
  },
  'gm-adventure': {
    title: 'Режим приключения (все)',
    description: 'Переключает всех игроков онлайн в режим приключения.',
  },
  'gm-spectator': {
    title: 'Режим наблюдателя (игрок)',
    description: 'Переводит указанного игрока в невидимый режим наблюдателя.',
  },
  'diff-peaceful': {
    title: 'Сложность: Мирная',
    description: 'Убирает враждебных мобов и автоматически восстанавливает здоровье.',
  },
  'diff-easy': {
    title: 'Сложность: Лёгкая',
    description: 'Мобы наносят меньше урона, а голод не убивает игроков.',
  },
  'diff-normal': {
    title: 'Сложность: Нормальная',
    description: 'Стандартная сложность игры для боя и выживания.',
  },
  'diff-hard': {
    title: 'Сложность: Сложная',
    description: 'Повышенный урон мобов; зомби могут ломать деревянные двери.',
  },
  'keep-inv-on': {
    title: 'Сохранять инвентарь при смерти',
    description: 'Игроки сохраняют все предметы и опыт после смерти.',
  },
  'keep-inv-off': {
    title: 'Терять инвентарь при смерти',
    description: 'Возвращает стандартное выпадение предметов и опыта при смерти.',
  },
  'mob-grief-off': {
    title: 'Отключить разрушения мобами',
    description: 'Запрещает криперам, эндерменам и другим мобам ломать или менять блоки.',
  },
  'pvp-off': {
    title: 'Отключить PvP',
    description: 'Запрещает игрокам наносить урон друг другу.',
  },
  list: {
    title: 'Список игроков онлайн',
    description: 'Выводит в консоль количество и имена всех подключённых игроков.',
  },
  say: {
    title: 'Объявление от сервера',
    description: 'Отправляет заметное сообщение [Server] всем игрокам в чат.',
  },
  tp: {
    title: 'Телепортировать игрока',
    description: 'Телепортирует <player> к другому игроку или по координатам (<target>).',
  },
  'give-diamonds': {
    title: 'Выдать 16 алмазов',
    description: 'Добавляет 16 алмазов напрямую в инвентарь указанного игрока.',
  },
  'xp-add': {
    title: 'Выдать 10 уровней опыта',
    description: 'Добавляет 10 уровней опыта указанному игроку.',
  },
  'effect-nightvision': {
    title: 'Ночное зрение (5 мин)',
    description: 'Накладывает на игрока эффект ночного зрения на 300 секунд.',
  },
  op: {
    title: 'Выдать права оператора',
    description: 'Даёт игроку права администратора сервера (ops.json).',
  },
  deop: {
    title: 'Забрать права оператора',
    description: 'Снимает права администратора с указанного игрока.',
  },
  kick: {
    title: 'Кикнуть игрока',
    description: 'Немедленно отключает игрока от сервера с указанием причины.',
  },
  ban: {
    title: 'Забанить игрока',
    description: 'Навсегда блокирует доступ игрока к серверу с указанием причины.',
  },
  pardon: {
    title: 'Разбанить игрока',
    description: 'Удаляет игрока из списка заблокированных.',
  },
  'save-all': {
    title: 'Сохранить мир сейчас',
    description: 'Немедленно сохраняет на диск все загруженные чанки и данные игроков.',
  },
  seed: {
    title: 'Показать сид мира',
    description: 'Выводит в консоль числовой ключ генерации мира (seed).',
  },
  setworldspawn: {
    title: 'Установить спавн мира',
    description: 'Задаёт точку появления по умолчанию для новых игроков.',
  },
  'whitelist-on': {
    title: 'Включить белый список',
    description: 'Разрешает вход только игрокам из белого списка и операторам.',
  },
  'whitelist-off': {
    title: 'Отключить белый список',
    description: 'Разрешает вход на сервер всем игрокам без белого списка.',
  },
  'whitelist-reload': {
    title: 'Перезагрузить белый список',
    description: 'Перечитывает whitelist.json с диска без перезапуска сервера.',
  },
  'kill-items': {
    title: 'Удалить выброшенные предметы',
    description: 'Удаляет все лежащие на земле предметы для снижения нагрузки.',
  },
  tps: {
    title: 'Показать TPS сервера',
    description: 'Показывает тики в секунду (1m, 5m, 15m) для оценки производительности.',
  },
  plugins: {
    title: 'Список плагинов',
    description: 'Выводит список всех загруженных плагинов и их статус.',
  },
};

const fr: CommandTextMap = {
  'time-day': {
    title: 'Mettre le jour',
    description: 'Règle l’heure du monde sur le matin (07:00 / 1000 ticks).',
  },
  'time-noon': {
    title: 'Mettre midi',
    description: 'Place le soleil au zénith à midi (12:00 / 6000 ticks).',
  },
  'time-sunset': {
    title: 'Mettre le coucher du soleil',
    description: 'Avance l’heure du monde au crépuscule (18:00 / 12000 ticks).',
  },
  'time-night': {
    title: 'Mettre la nuit',
    description: 'Règle l’heure sur la tombée de la nuit, lorsque les monstres apparaissent (19:00 / 13000 ticks).',
  },
  'time-midnight': {
    title: 'Mettre minuit',
    description: 'Règle l’heure du monde exactement à minuit (00:00 / 18000 ticks).',
  },
  'time-add': {
    title: 'Avancer le temps (+1000 ticks)',
    description: 'Avance l’horloge du monde de 1000 ticks (environ 1 heure en jeu).',
  },
  'daylight-off': {
    title: 'Figer le cycle jour/nuit',
    description: 'Arrête le mouvement du soleil et de la lune pour garder l’heure actuelle.',
  },
  'daylight-on': {
    title: 'Reprendre le cycle jour/nuit',
    description: 'Réactive l’alternance normale du jour et de la nuit.',
  },
  'weather-clear': {
    title: 'Temps dégagé',
    description: 'Arrête la pluie et l’orage et rétablit un ciel ensoleillé.',
  },
  'weather-rain': {
    title: 'Lancer la pluie',
    description: 'Déclenche la pluie (ou la neige dans les biomes froids).',
  },
  'weather-thunder': {
    title: 'Lancer un orage',
    description: 'Déclenche un orage avec éclairs et ciel sombre.',
  },
  'weather-cycle-off': {
    title: 'Verrouiller la météo',
    description: 'Empêche la météo de changer automatiquement.',
  },
  'weather-cycle-on': {
    title: 'Reprendre le cycle météo',
    description: 'Autorise à nouveau les changements météo naturels.',
  },
  'gm-survival': {
    title: 'Mode Survie (tous)',
    description: 'Passe tous les joueurs en ligne en mode Survie.',
  },
  'gm-creative': {
    title: 'Mode Créatif (tous)',
    description: 'Passe tous les joueurs en mode Créatif avec vol et blocs illimités.',
  },
  'gm-adventure': {
    title: 'Mode Aventure (tous)',
    description: 'Passe tous les joueurs en ligne en mode Aventure.',
  },
  'gm-spectator': {
    title: 'Mode Spectateur (joueur)',
    description: 'Place le joueur indiqué en mode Spectateur invisible.',
  },
  'diff-peaceful': {
    title: 'Difficulté : Paisible',
    description: 'Supprime les monstres hostiles et régénère la vie automatiquement.',
  },
  'diff-easy': {
    title: 'Difficulté : Facile',
    description: 'Les monstres infligent moins de dégâts et la faim ne tue pas.',
  },
  'diff-normal': {
    title: 'Difficulté : Normale',
    description: 'Difficulté standard de Minecraft pour le combat et la survie.',
  },
  'diff-hard': {
    title: 'Difficulté : Difficile',
    description: 'Dégâts accrus des monstres ; les zombies peuvent casser les portes en bois.',
  },
  'keep-inv-on': {
    title: 'Garder l’inventaire à la mort',
    description: 'Les joueurs conservent leurs objets et leur expérience en mourant.',
  },
  'keep-inv-off': {
    title: 'Perdre l’inventaire à la mort',
    description: 'Rétablit le comportement par défaut à la mort.',
  },
  'mob-grief-off': {
    title: 'Désactiver le mob griefing',
    description: 'Empêche les Creepers, Endermen et autres mobs de détruire des blocs.',
  },
  'pvp-off': {
    title: 'Désactiver le PvP',
    description: 'Empêche les joueurs de s’infliger des dégâts entre eux.',
  },
  list: {
    title: 'Lister les joueurs en ligne',
    description: 'Affiche dans la console le nombre et les noms des joueurs connectés.',
  },
  say: {
    title: 'Diffuser un message serveur',
    description: 'Envoie une annonce [Server] visible par tous les joueurs dans le chat.',
  },
  tp: {
    title: 'Téléporter un joueur',
    description: 'Téléporte <player> vers un autre joueur ou des coordonnées (<target>).',
  },
  'give-diamonds': {
    title: 'Donner 16 diamants',
    description: 'Ajoute 16 diamants directement dans l’inventaire du joueur.',
  },
  'xp-add': {
    title: 'Donner 10 niveaux d’XP',
    description: 'Ajoute 10 niveaux d’expérience au joueur spécifié.',
  },
  'effect-nightvision': {
    title: 'Vision nocturne (5 min)',
    description: 'Applique l’effet Vision nocturne à un joueur pendant 300 secondes.',
  },
  op: {
    title: 'Accorder le statut opérateur',
    description: 'Donne les droits d’administrateur serveur à un joueur.',
  },
  deop: {
    title: 'Retirer le statut opérateur',
    description: 'Révoque les droits d’administrateur d’un joueur.',
  },
  kick: {
    title: 'Expulser un joueur',
    description: 'Déconnecte immédiatement un joueur du serveur avec un motif.',
  },
  ban: {
    title: 'Bannir un joueur',
    description: 'Bloque définitivement l’accès d’un joueur au serveur.',
  },
  pardon: {
    title: 'Débannir un joueur',
    description: 'Retire un joueur de la liste des bannis.',
  },
  'save-all': {
    title: 'Sauvegarder le monde',
    description: 'Enregistre immédiatement sur disque tous les chunks et données joueurs.',
  },
  seed: {
    title: 'Afficher la graine du monde',
    description: 'Affiche la graine numérique (seed) de génération du monde.',
  },
  setworldspawn: {
    title: 'Définir le spawn du monde',
    description: 'Définit le point d’apparition par défaut des nouveaux joueurs.',
  },
  'whitelist-on': {
    title: 'Activer la liste blanche',
    description: 'Autorise uniquement les joueurs en liste blanche et les opérateurs.',
  },
  'whitelist-off': {
    title: 'Désactiver la liste blanche',
    description: 'Permet à n’importe quel joueur de rejoindre le serveur.',
  },
  'whitelist-reload': {
    title: 'Recharger la liste blanche',
    description: 'Recharge whitelist.json depuis le disque sans redémarrer le serveur.',
  },
  'kill-items': {
    title: 'Supprimer les objets au sol',
    description: 'Supprime tous les objets lâchés au sol pour réduire le lag.',
  },
  tps: {
    title: 'Afficher les TPS serveur',
    description: 'Affiche les ticks par seconde (1m, 5m, 15m) pour mesurer les performances.',
  },
  plugins: {
    title: 'Lister les plugins',
    description: 'Affiche tous les plugins chargés ainsi que leur état.',
  },
};

const pt: CommandTextMap = {
  'time-day': {
    title: 'Definir para dia',
    description: 'Define o horário do mundo para a manhã (07:00 / 1000 ticks).',
  },
  'time-noon': {
    title: 'Definir para meio-dia',
    description: 'Coloca o sol no ponto mais alto ao meio-dia (12:00 / 6000 ticks).',
  },
  'time-sunset': {
    title: 'Definir para pôr do sol',
    description: 'Move o horário do mundo para o entardecer (18:00 / 12000 ticks).',
  },
  'time-night': {
    title: 'Definir para noite',
    description: 'Define o início da noite, quando mobs hostis surgem (19:00 / 13000 ticks).',
  },
  'time-midnight': {
    title: 'Definir para meia-noite',
    description: 'Define o horário do mundo exatamente para meia-noite (00:00 / 18000 ticks).',
  },
  'time-add': {
    title: 'Avançar tempo (+1000 ticks)',
    description: 'Avança o relógio do mundo em 1000 ticks (cerca de 1 hora no jogo).',
  },
  'daylight-off': {
    title: 'Congelar ciclo dia/noite',
    description: 'Impede o movimento do sol e da lua mantendo o horário atual fixo.',
  },
  'daylight-on': {
    title: 'Retomar ciclo dia/noite',
    description: 'Reativa a passagem normal do dia e da noite.',
  },
  'weather-clear': {
    title: 'Tempo limpo',
    description: 'Encerra chuva e tempestades deixando o céu limpo.',
  },
  'weather-rain': {
    title: 'Iniciar chuva',
    description: 'Inicia chuva (ou neve em biomas frios) em todo o mundo.',
  },
  'weather-thunder': {
    title: 'Iniciar tempestade',
    description: 'Inicia uma tempestade com raios e céu escuro.',
  },
  'weather-cycle-off': {
    title: 'Travar clima',
    description: 'Impede que o clima mude automaticamente.',
  },
  'weather-cycle-on': {
    title: 'Retomar ciclo climático',
    description: 'Permite novamente mudanças naturais do clima.',
  },
  'gm-survival': {
    title: 'Modo Sobrevivência (todos)',
    description: 'Coloca todos os jogadores online no modo Sobrevivência.',
  },
  'gm-creative': {
    title: 'Modo Criativo (todos)',
    description: 'Coloca todos os jogadores no modo Criativo com voo e blocos ilimitados.',
  },
  'gm-adventure': {
    title: 'Modo Aventura (todos)',
    description: 'Coloca todos os jogadores online no modo Aventura.',
  },
  'gm-spectator': {
    title: 'Modo Espectador (jogador)',
    description: 'Coloca o jogador especificado no modo Espectador invisível.',
  },
  'diff-peaceful': {
    title: 'Dificuldade: Pacífico',
    description: 'Remove mobs hostis e regenera a vida automaticamente.',
  },
  'diff-easy': {
    title: 'Dificuldade: Fácil',
    description: 'Mobs causam menos dano e a fome não mata jogadores.',
  },
  'diff-normal': {
    title: 'Dificuldade: Normal',
    description: 'Dificuldade padrão do Minecraft para combate e sobrevivência.',
  },
  'diff-hard': {
    title: 'Dificuldade: Difícil',
    description: 'Dano maior dos mobs; zumbis podem quebrar portas de madeira.',
  },
  'keep-inv-on': {
    title: 'Manter inventário ao morrer',
    description: 'Jogadores mantêm todos os itens e experiência ao morrer.',
  },
  'keep-inv-off': {
    title: 'Perder inventário ao morrer',
    description: 'Restaura o comportamento padrão ao morrer.',
  },
  'mob-grief-off': {
    title: 'Desativar mob griefing',
    description: 'Impede que Creepers, Endermen e outros mobs destruam blocos.',
  },
  'pvp-off': {
    title: 'Desativar PvP',
    description: 'Impede que jogadores causem dano uns aos outros.',
  },
  list: {
    title: 'Listar jogadores online',
    description: 'Exibe no console a quantidade e os nomes dos jogadores conectados.',
  },
  say: {
    title: 'Enviar aviso do servidor',
    description: 'Envia uma mensagem [Server] visível para todos os jogadores no chat.',
  },
  tp: {
    title: 'Teleportar jogador',
    description: 'Teleporta <player> para outro jogador ou coordenadas (<target>).',
  },
  'give-diamonds': {
    title: 'Dar 16 diamantes',
    description: 'Adiciona 16 diamantes diretamente ao inventário do jogador.',
  },
  'xp-add': {
    title: 'Dar 10 níveis de XP',
    description: 'Adiciona 10 níveis de experiência ao jogador informado.',
  },
  'effect-nightvision': {
    title: 'Visão noturna (5 min)',
    description: 'Aplica o efeito Visão Noturna ao jogador por 300 segundos.',
  },
  op: {
    title: 'Conceder operador',
    description: 'Concede permissões de administrador do servidor a um jogador.',
  },
  deop: {
    title: 'Remover operador',
    description: 'Remove as permissões de administrador de um jogador.',
  },
  kick: {
    title: 'Expulsar jogador',
    description: 'Desconecta imediatamente um jogador do servidor com um motivo.',
  },
  ban: {
    title: 'Banir jogador',
    description: 'Bloqueia permanentemente o acesso de um jogador ao servidor.',
  },
  pardon: {
    title: 'Desbanir jogador',
    description: 'Remove um jogador da lista de banidos.',
  },
  'save-all': {
    title: 'Salvar mundo agora',
    description: 'Grava imediatamente no disco todos os chunks e dados dos jogadores.',
  },
  seed: {
    title: 'Mostrar seed do mundo',
    description: 'Exibe no console o valor numérico (seed) de geração do mundo.',
  },
  setworldspawn: {
    title: 'Definir spawn do mundo',
    description: 'Define o ponto de nascimento padrão para novos jogadores.',
  },
  'whitelist-on': {
    title: 'Ativar whitelist',
    description: 'Permite entrada apenas para jogadores na whitelist e operadores.',
  },
  'whitelist-off': {
    title: 'Desativar whitelist',
    description: 'Permite que qualquer jogador entre sem estar na whitelist.',
  },
  'whitelist-reload': {
    title: 'Recarregar whitelist',
    description: 'Recarrega whitelist.json do disco sem reiniciar o servidor.',
  },
  'kill-items': {
    title: 'Limpar itens no chão',
    description: 'Remove todos os itens soltos no chão para reduzir o lag.',
  },
  tps: {
    title: 'Mostrar TPS do servidor',
    description: 'Exibe ticks por segundo (1m, 5m, 15m) para avaliar desempenho.',
  },
  plugins: {
    title: 'Listar plugins instalados',
    description: 'Lista todos os plugins carregados e o status de cada um.',
  },
};

const pl: CommandTextMap = {
  'time-day': {
    title: 'Ustaw dzień',
    description: 'Ustawia czas świata na poranek (07:00 / 1000 ticków).',
  },
  'time-noon': {
    title: 'Ustaw południe',
    description: 'Ustawia słońce w zenicie w południe (12:00 / 6000 ticków).',
  },
  'time-sunset': {
    title: 'Ustaw zachód słońca',
    description: 'Przesuwa czas świata na zmierzch (18:00 / 12000 ticków).',
  },
  'time-night': {
    title: 'Ustaw noc',
    description: 'Ustawia początek nocy, gdy pojawiają się wrogie moby (19:00 / 13000 ticków).',
  },
  'time-midnight': {
    title: 'Ustaw północ',
    description: 'Ustawia czas świata dokładnie na północ (00:00 / 18000 ticków).',
  },
  'time-add': {
    title: 'Przewiń czas (+1000 ticków)',
    description: 'Przesuwa zegar świata o 1000 ticków do przodu (ok. 1 godzina w grze).',
  },
  'daylight-off': {
    title: 'Zatrzymaj cykl dnia i nocy',
    description: 'Zatrzymuje ruch słońca i księżyca na bieżącej porze dnia.',
  },
  'daylight-on': {
    title: 'Wznów cykl dnia i nocy',
    description: 'Przywraca normalny upływ dnia i nocy.',
  },
  'weather-clear': {
    title: 'Bezchmurna pogoda',
    description: 'Kończy deszcz i burze oraz przywraca słoneczne niebo.',
  },
  'weather-rain': {
    title: 'Włącz deszcz',
    description: 'Uruchamia deszcz (lub śnieg w zimnych biomach) w całym świecie.',
  },
  'weather-thunder': {
    title: 'Włącz burzę',
    description: 'Uruchamia burzę z piorunami i ciemnym niebem.',
  },
  'weather-cycle-off': {
    title: 'Zablokuj pogodę',
    description: 'Zapobiega automatycznym zmianom pogody.',
  },
  'weather-cycle-on': {
    title: 'Wznów cykl pogody',
    description: 'Ponownie pozwala na naturalne zmiany pogody.',
  },
  'gm-survival': {
    title: 'Tryb przetrwania (wszyscy)',
    description: 'Przełącza wszystkich graczy online w tryb przetrwania.',
  },
  'gm-creative': {
    title: 'Tryb kreatywny (wszyscy)',
    description: 'Przełącza wszystkich graczy w tryb kreatywny z lataniem i nieograniczonymi blokami.',
  },
  'gm-adventure': {
    title: 'Tryb przygodowy (wszyscy)',
    description: 'Przełącza wszystkich graczy online w tryb przygodowy.',
  },
  'gm-spectator': {
    title: 'Tryb obserwatora (gracz)',
    description: 'Przełącza wybranego gracza w niewidoczny tryb obserwatora.',
  },
  'diff-peaceful': {
    title: 'Poziom: Pokojowy',
    description: 'Usuwa wrogie moby i automatycznie regeneruje zdrowie.',
  },
  'diff-easy': {
    title: 'Poziom: Łatwy',
    description: 'Moby zadają mniejsze obrażenia, a głód nie zabija graczy.',
  },
  'diff-normal': {
    title: 'Poziom: Normalny',
    description: 'Standardowy poziom trudności Minecrafta.',
  },
  'diff-hard': {
    title: 'Poziom: Trudny',
    description: 'Większe obrażenia mobów; zombie mogą wyłamywać drewniane drzwi.',
  },
  'keep-inv-on': {
    title: 'Zachowaj ekwipunek po śmierci',
    description: 'Gracze zachowują przedmioty i doświadczenie po śmierci.',
  },
  'keep-inv-off': {
    title: 'Upuszczaj ekwipunek po śmierci',
    description: 'Przywraca domyślne zachowanie po śmierci gracza.',
  },
  'mob-grief-off': {
    title: 'Wyłącz niszczenie przez moby',
    description: 'Zapobiega niszczeniu bloków przez Creepery, Endermany i inne moby.',
  },
  'pvp-off': {
    title: 'Wyłącz PvP',
    description: 'Uniemożliwia graczom zadawanie sobie nawzajem obrażeń.',
  },
  list: {
    title: 'Lista graczy online',
    description: 'Wyświetla w konsoli liczbę i nicki wszystkich połączonych graczy.',
  },
  say: {
    title: 'Wyślij ogłoszenie serwera',
    description: 'Wysyła widoczną wiadomość [Server] do wszystkich graczy na czacie.',
  },
  tp: {
    title: 'Teleportuj gracza',
    description: 'Teleportuje <player> do innego gracza lub pod współrzędne (<target>).',
  },
  'give-diamonds': {
    title: 'Daj 16 diamentów',
    description: 'Dodaje 16 diamentów bezpośrednio do ekwipunku gracza.',
  },
  'xp-add': {
    title: 'Dodaj 10 poziomów XP',
    description: 'Przyznaje 10 poziomów doświadczenia wskazanemu graczowi.',
  },
  'effect-nightvision': {
    title: 'Widzenie w ciemności (5 min)',
    description: 'Nadaje graczowi efekt widzenia w ciemności na 300 sekund.',
  },
  op: {
    title: 'Nadaj uprawnienia operatora',
    description: 'Nadaje graczowi uprawnienia administratora serwera.',
  },
  deop: {
    title: 'Odbierz uprawnienia operatora',
    description: 'Usuwa uprawnienia administratora danemu graczowi.',
  },
  kick: {
    title: 'Wyrzuć gracza',
    description: 'Natychmiast rozłącza gracza z serwera z podaniem powodu.',
  },
  ban: {
    title: 'Zbanuj gracza',
    description: 'Na stałe blokuje graczowi dostęp do serwera z podaniem powodu.',
  },
  pardon: {
    title: 'Odbanuj gracza',
    description: 'Usuwa gracza z listy zbanowanych.',
  },
  'save-all': {
    title: 'Zapisz świat teraz',
    description: 'Natychmiast zapisuje na dysk wszystkie załadowane chunki i dane graczy.',
  },
  seed: {
    title: 'Pokaż ziarno świata',
    description: 'Wyświetla w konsoli liczbowy seed generacji świata.',
  },
  setworldspawn: {
    title: 'Ustaw spawn świata',
    description: 'Ustawia domyślny punkt odrodzenia dla nowych graczy.',
  },
  'whitelist-on': {
    title: 'Włącz białą listę',
    description: 'Wpuszcza tylko graczy z białej listy oraz operatorów.',
  },
  'whitelist-off': {
    title: 'Wyłącz białą listę',
    description: 'Pozwala każdemu graczowi dołączyć bez wpisu na białej liście.',
  },
  'whitelist-reload': {
    title: 'Przeładuj białą listę',
    description: 'Ponownie wczytuje plik whitelist.json bez restartu serwera.',
  },
  'kill-items': {
    title: 'Usuń przedmioty z ziemi',
    description: 'Usuwa wszystkie leżące na ziemi przedmioty, aby zmniejszyć lagi.',
  },
  tps: {
    title: 'Pokaż TPS serwera',
    description: 'Wyświetla liczbę ticków na sekundę (1m, 5m, 15m) do kontroli wydajności.',
  },
  plugins: {
    title: 'Lista pluginów',
    description: 'Wyświetla wszystkie załadowane pluginy i ich status.',
  },
};

const ja: CommandTextMap = {
  'time-day': {
    title: '時間を朝に設定',
    description: 'ワールドの時間を朝（07:00 / 1000ティック）に設定します。',
  },
  'time-noon': {
    title: '時間を正午に設定',
    description: '太陽が真上に来る正午（12:00 / 6000ティック）に設定します。',
  },
  'time-sunset': {
    title: '時間を夕方に設定',
    description: '日が沈む夕方（18:00 / 12000ティック）に設定します。',
  },
  'time-night': {
    title: '時間を夜に設定',
    description: '敵対モブが出現し始める夜（19:00 / 13000ティック）に設定します。',
  },
  'time-midnight': {
    title: '時間を深夜に設定',
    description: 'ワールドの時間を深夜（00:00 / 18000ティック）に設定します。',
  },
  'time-add': {
    title: '時間を進める（+1000ティック）',
    description: '現在の時間を1000ティック（ゲーム内約1時間）進めます。',
  },
  'daylight-off': {
    title: '昼夜サイクルを停止',
    description: '太陽と月の動きを止め、現在の時間帯を固定します。',
  },
  'daylight-on': {
    title: '昼夜サイクルを再開',
    description: '通常の昼夜の移り変わりを再び有効にします。',
  },
  'weather-clear': {
    title: '天気を晴れにする',
    description: '雨や雷雨を止めて晴天にします。',
  },
  'weather-rain': {
    title: '雨を降らせる',
    description: 'ワールド全体で雨（寒冷バイオームでは雪）を降らせます。',
  },
  'weather-thunder': {
    title: '雷雨にする',
    description: '雷と暗い空を伴う雷雨を発生させます。',
  },
  'weather-cycle-off': {
    title: '天気を固定',
    description: '天気が自動で変化しないようにします。',
  },
  'weather-cycle-on': {
    title: '天気サイクルを再開',
    description: '天気が時間経過で自然に変化するよう戻します。',
  },
  'gm-survival': {
    title: 'サバイバルモード（全員）',
    description: 'オンラインの全プレイヤーをサバイバルモードに変更します。',
  },
  'gm-creative': {
    title: 'クリエイティブモード（全員）',
    description: '全プレイヤーを飛行・無限ブロックのクリエイティブモードにします。',
  },
  'gm-adventure': {
    title: 'アドベンチャーモード（全員）',
    description: 'オンラインの全プレイヤーをアドベンチャーモードに変更します。',
  },
  'gm-spectator': {
    title: 'スペクテイターモード（指定プレイヤー）',
    description: '指定したプレイヤーをブロックを通り抜けられる観戦モードにします。',
  },
  'diff-peaceful': {
    title: '難易度：ピースフル',
    description: '敵対モブを消し、体力が自動回復するようにします。',
  },
  'diff-easy': {
    title: '難易度：イージー',
    description: 'モブの攻撃力が下がり、空腹で死亡しなくなります。',
  },
  'diff-normal': {
    title: '難易度：ノーマル',
    description: '標準的なMinecraftの戦闘・サバイバル難易度です。',
  },
  'diff-hard': {
    title: '難易度：ハード',
    description: 'モブのダメージが増加し、ゾンビが木のドアを破壊します。',
  },
  'keep-inv-on': {
    title: '死亡時にインベントリ保持',
    description: '死亡してもアイテムと経験値を失わなくなります。',
  },
  'keep-inv-off': {
    title: '死亡時にアイテムをドロップ',
    description: '死亡時にアイテムと経験値を落とす通常設定に戻します。',
  },
  'mob-grief-off': {
    title: 'モブによるブロック破壊を無効化',
    description: 'クリーパーやエンダーマン等による地形破壊を防止します。',
  },
  'pvp-off': {
    title: 'PvPを無効化',
    description: 'プレイヤー同士がダメージを与えられないようにします。',
  },
  list: {
    title: 'オンラインプレイヤー一覧',
    description: '接続中のプレイヤー人数と名前をコンソールに表示します。',
  },
  say: {
    title: 'サーバー全体メッセージ',
    description: 'オンラインの全プレイヤーのチャットに [Server] 通知を送ります。',
  },
  tp: {
    title: 'プレイヤーをテレポート',
    description: '<player> を別のプレイヤーまたは座標（<target>）へ移動します。',
  },
  'give-diamonds': {
    title: 'ダイヤモンド16個を付与',
    description: '指定プレイヤーのインベントリにダイヤモンドを16個追加します。',
  },
  'xp-add': {
    title: '経験値10レベルを付与',
    description: '指定したプレイヤーに経験値レベルを10追加します。',
  },
  'effect-nightvision': {
    title: '暗視効果を付与（5分間）',
    description: 'プレイヤーに300秒間の暗視ステータス効果を付与します。',
  },
  op: {
    title: 'オペレーター権限を付与',
    description: 'プレイヤーにサーバー管理者権限を付与します（ops.json）。',
  },
  deop: {
    title: 'オペレーター権限を剥奪',
    description: 'プレイヤーからサーバー管理者権限を削除します。',
  },
  kick: {
    title: 'プレイヤーをキック',
    description: '理由を添えてプレイヤーをサーバーから即座に切断します。',
  },
  ban: {
    title: 'プレイヤーをBAN',
    description: '理由を添えてプレイヤーのサーバー参加を永久に禁止します。',
  },
  pardon: {
    title: 'プレイヤーのBAN解除',
    description: 'BANリストからプレイヤーを削除し再参加を許可します。',
  },
  'save-all': {
    title: 'ワールドを今すぐ保存',
    description: '読み込み済みのチャンクとプレイヤーデータを即座にディスクへ保存します。',
  },
  seed: {
    title: 'ワールドシード値を表示',
    description: 'ワールド生成に使われた数値シードをコンソールに表示します。',
  },
  setworldspawn: {
    title: 'ワールドスポーンを設定',
    description: '新規プレイヤーの初期スポーン地点を設定します。',
  },
  'whitelist-on': {
    title: 'ホワイトリストを有効化',
    description: 'ホワイトリスト登録者と管理者のみ参加可能にします。',
  },
  'whitelist-off': {
    title: 'ホワイトリストを無効化',
    description: 'ホワイトリストなしで誰でも参加できるようにします。',
  },
  'whitelist-reload': {
    title: 'ホワイトリストを再読み込み',
    description: 'サーバーを再起動せずに whitelist.json を再読み込みします。',
  },
  'kill-items': {
    title: 'ドロップアイテムを一括削除',
    description: '地面に落ちているアイテムをすべて削除しラグを軽減します。',
  },
  tps: {
    title: 'サーバーTPSを表示',
    description: '1分・5分・15分平均のTPSを表示して負荷を確認します。',
  },
  plugins: {
    title: 'プラグイン一覧を表示',
    description: '読み込まれている全プラグインと有効状態を表示します。',
  },
};

const zh: CommandTextMap = {
  'time-day': {
    title: '设为白天',
    description: '将世界时间设为清晨（07:00 / 1000 刻）。',
  },
  'time-noon': {
    title: '设为正午',
    description: '将太阳置于正空中的正午时刻（12:00 / 6000 刻）。',
  },
  'time-sunset': {
    title: '设为黄昏',
    description: '将世界时间调至日落黄昏（18:00 / 12000 刻）。',
  },
  'time-night': {
    title: '设为夜晚',
    description: '将世界时间设为入夜，敌对生物开始生成（19:00 / 13000 刻）。',
  },
  'time-midnight': {
    title: '设为午夜',
    description: '将世界时间设为午夜零点（00:00 / 18000 刻）。',
  },
  'time-add': {
    title: '快进时间（+1000 刻）',
    description: '将当前世界时间向前推进 1000 刻（约游戏内 1 小时）。',
  },
  'daylight-off': {
    title: '锁定昼夜循环',
    description: '暂停太阳和月亮移动，保持当前时间不变。',
  },
  'daylight-on': {
    title: '恢复昼夜循环',
    description: '重新启用正常的白天与黑夜交替。',
  },
  'weather-clear': {
    title: '设为晴天',
    description: '停止降雨和雷暴，恢复晴朗天气。',
  },
  'weather-rain': {
    title: '开始下雨',
    description: '在全地图开启降雨（寒冷群系为降雪）。',
  },
  'weather-thunder': {
    title: '开始雷暴',
    description: '开启伴有闪电和昏暗天空的雷暴天气。',
  },
  'weather-cycle-off': {
    title: '锁定天气',
    description: '禁止世界天气自动变化。',
  },
  'weather-cycle-on': {
    title: '恢复天气循环',
    description: '重新允许天气随时间自然变化。',
  },
  'gm-survival': {
    title: '生存模式（全体玩家）',
    description: '将所有在线玩家切换为生存模式。',
  },
  'gm-creative': {
    title: '创造模式（全体玩家）',
    description: '将所有在线玩家切换为可飞行且方块无限的创造模式。',
  },
  'gm-adventure': {
    title: '冒险模式（全体玩家）',
    description: '将所有在线玩家切换为冒险模式。',
  },
  'gm-spectator': {
    title: '旁观模式（指定玩家）',
    description: '让指定玩家进入可穿墙隐身的旁观模式。',
  },
  'diff-peaceful': {
    title: '难度：和平',
    description: '移除敌对生物并自动回复玩家生命值。',
  },
  'diff-easy': {
    title: '难度：简单',
    description: '敌对生物伤害降低，饥饿不会致死。',
  },
  'diff-normal': {
    title: '难度：普通',
    description: 'Minecraft 标准战斗与生存难度。',
  },
  'diff-hard': {
    title: '难度：困难',
    description: '怪物伤害更高，僵尸可以破坏木门。',
  },
  'keep-inv-on': {
    title: '开启死亡不掉落',
    description: '玩家死亡后保留所有物品和经验值。',
  },
  'keep-inv-off': {
    title: '关闭死亡不掉落',
    description: '恢复默认设定：玩家死亡时掉落物品和经验。',
  },
  'mob-grief-off': {
    title: '禁用生物破坏方块',
    description: '防止苦力怕、末影人等生物破坏或搬运方块。',
  },
  'pvp-off': {
    title: '关闭玩家对战 (PvP)',
    description: '禁止玩家之间互相造成伤害。',
  },
  list: {
    title: '查看在线玩家',
    description: '在控制台列出当前在线人数及所有玩家名称。',
  },
  say: {
    title: '发送服务器广播',
    description: '向所有在线玩家的聊天栏发送 [Server] 公告。',
  },
  tp: {
    title: '传送玩家',
    description: '将 <player> 传送至另一名玩家或目标坐标（<target>）。',
  },
  'give-diamonds': {
    title: '给予 16 颗钻石',
    description: '直接向目标玩家背包发放 16 颗钻石。',
  },
  'xp-add': {
    title: '增加 10 级经验',
    description: '为指定玩家增加 10 级经验等级。',
  },
  'effect-nightvision': {
    title: '给予夜视效果（5 分钟）',
    description: '为玩家施加持续 300 秒的夜视状态效果。',
  },
  op: {
    title: '授予管理员权限',
    description: '授予玩家服务器管理员权限（写入 ops.json）。',
  },
  deop: {
    title: '撤销管理员权限',
    description: '移除指定玩家的服务器管理员权限。',
  },
  kick: {
    title: '踢出玩家',
    description: '附带原因立即将玩家断开连接。',
  },
  ban: {
    title: '封禁玩家',
    description: '附带原因永久禁止该玩家加入服务器。',
  },
  pardon: {
    title: '解除封禁',
    description: '将玩家移出封禁列表以允许其重新加入。',
  },
  'save-all': {
    title: '立即保存世界',
    description: '立即将所有已加载区块与玩家数据写入磁盘。',
  },
  seed: {
    title: '显示世界种子',
    description: '在控制台输出当前世界的数字种子值。',
  },
  setworldspawn: {
    title: '设置世界出生点',
    description: '重新设定新玩家的默认出生点位置。',
  },
  'whitelist-on': {
    title: '开启白名单',
    description: '仅允许白名单玩家和管理员加入服务器。',
  },
  'whitelist-off': {
    title: '关闭白名单',
    description: '允许所有玩家无需白名单即可加入。',
  },
  'whitelist-reload': {
    title: '重载白名单',
    description: '无需重启服务器即可重新读取 whitelist.json。',
  },
  'kill-items': {
    title: '清理地面掉落物',
    description: '清除所有散落在地面的物品以减少卡顿。',
  },
  tps: {
    title: '查看服务器 TPS',
    description: '显示 1m、5m、15m 每秒刻数以检查服务器性能。',
  },
  plugins: {
    title: '列出已装插件',
    description: '显示所有已加载插件及其启用状态。',
  },
};

const tr: CommandTextMap = {
  'time-day': {
    title: 'Saati gündüz yap',
    description: 'Dünya saatini sabaha ayarlar (07:00 / 1000 tick).',
  },
  'time-noon': {
    title: 'Saati öğle yap',
    description: 'Güneşi tam tepeye, öğle vaktine alır (12:00 / 6000 tick).',
  },
  'time-sunset': {
    title: 'Saati gün batımı yap',
    description: 'Dünya saatini gün batımına alır (18:00 / 12000 tick).',
  },
  'time-night': {
    title: 'Saati gece yap',
    description: 'Düşman mobların doğmaya başladığı gece vaktine ayarlar (19:00 / 13000 tick).',
  },
  'time-midnight': {
    title: 'Saati gece yarısı yap',
    description: 'Dünya saatini tam gece yarısına ayarlar (00:00 / 18000 tick).',
  },
  'time-add': {
    title: 'Zamanı ileri al (+1000 tick)',
    description: 'Mevcut dünya saatini 1000 tick (yaklaşık 1 oyun saati) ileri sarar.',
  },
  'daylight-off': {
    title: 'Gündüz/gece döngüsünü durdur',
    description: 'Güneş ve ayın hareketini durdurarak mevcut saati sabitler.',
  },
  'daylight-on': {
    title: 'Gündüz/gece döngüsünü başlat',
    description: 'Normal gece ve gündüz akışını yeniden etkinleştirir.',
  },
  'weather-clear': {
    title: 'Havayı açık yap',
    description: 'Yağmur ve fırtınayı durdurup güneşli hava sağlar.',
  },
  'weather-rain': {
    title: 'Yağmur başlat',
    description: 'Dünya genelinde yağmur (soğuk biyomlarda kar) başlatır.',
  },
  'weather-thunder': {
    title: 'Fırtına başlat',
    description: 'Şimşekli ve karanlık gökyüzlü bir gök gürültülü fırtına başlatır.',
  },
  'weather-cycle-off': {
    title: 'Hava durumunu kilitle',
    description: 'Hava durumunun otomatik olarak değişmesini engeller.',
  },
  'weather-cycle-on': {
    title: 'Hava döngüsünü başlat',
    description: 'Hava durumunun zamanla doğal olarak değişmesine tekrar izin verir.',
  },
  'gm-survival': {
    title: 'Hayatta kalma modu (herkes)',
    description: 'Çevrimiçi tüm oyuncuları Hayatta Kalma moduna geçirir.',
  },
  'gm-creative': {
    title: 'Yaratıcı mod (herkes)',
    description: 'Tüm oyuncuları uçuş ve sınırsız bloklu Yaratıcı moda geçirir.',
  },
  'gm-adventure': {
    title: 'Macera modu (herkes)',
    description: 'Çevrimiçi tüm oyuncuları Macera moduna geçirir.',
  },
  'gm-spectator': {
    title: 'İzleyici modu (oyuncu)',
    description: 'Belirtilen oyuncuyu görünmez İzleyici moduna geçirir.',
  },
  'diff-peaceful': {
    title: 'Zorluk: Barışçıl',
    description: 'Düşman mobları kaldırır ve canı otomatik yeniler.',
  },
  'diff-easy': {
    title: 'Zorluk: Kolay',
    description: 'Moblar daha az hasar verir; açlık oyuncuyu öldürmez.',
  },
  'diff-normal': {
    title: 'Zorluk: Normal',
    description: 'Standart Minecraft savaş ve hayatta kalma zorluğu.',
  },
  'diff-hard': {
    title: 'Zorluk: Zor',
    description: 'Daha yüksek mob hasarı; zombiler ahşap kapıları kırabilir.',
  },
  'keep-inv-on': {
    title: 'Ölünce envanteri koru',
    description: 'Oyuncular öldüğünde eşyalarını ve deneyimlerini kaybetmez.',
  },
  'keep-inv-off': {
    title: 'Ölünce envanteri düşür',
    description: 'Ölümde eşya ve XP düşürme varsayılan davranışını geri yükler.',
  },
  'mob-grief-off': {
    title: 'Mob yıkımını kapat',
    description: 'Creeper, Enderman ve diğer mobların blok kırmasını engeller.',
  },
  'pvp-off': {
    title: 'PvP’yi kapat',
    description: 'Oyuncuların birbirine hasar vermesini engeller.',
  },
  list: {
    title: 'Çevrimiçi oyuncuları listele',
    description: 'Bağlı oyuncu sayısını ve isimlerini konsolda gösterir.',
  },
  say: {
    title: 'Sunucu duyurusu gönder',
    description: 'Sohbetteki tüm çevrimiçi oyunculara [Server] mesajı yayınlar.',
  },
  tp: {
    title: 'Oyuncuyu ışınla',
    description: '<player> oyuncusunu başka bir oyuncuya veya koordinata (<target>) ışınlar.',
  },
  'give-diamonds': {
    title: '16 elmas ver',
    description: 'Hedef oyuncunun envanterine doğrudan 16 elmas ekler.',
  },
  'xp-add': {
    title: '10 XP seviyesi ver',
    description: 'Belirtilen oyuncuya 10 deneyim seviyesi ekler.',
  },
  'effect-nightvision': {
    title: 'Gece Görüşü ver (5 dk)',
    description: 'Oyuncuya 300 saniye boyunca Gece Görüşü etkisi verir.',
  },
  op: {
    title: 'Operatör yetkisi ver',
    description: 'Bir oyuncuya sunucu yöneticisi yetkisi verir (ops.json).',
  },
  deop: {
    title: 'Operatör yetkisini al',
    description: 'Bir oyuncunun sunucu yöneticisi yetkisini kaldırır.',
  },
  kick: {
    title: 'Oyuncuyu at',
    description: 'Bir oyuncuyu isteğe bağlı bir sebeple sunucudan hemen çıkarır.',
  },
  ban: {
    title: 'Oyuncuyu yasakla',
    description: 'Bir oyuncunun sunucuya girişini kalıcı olarak engeller.',
  },
  pardon: {
    title: 'Oyuncunun yasağını kaldır',
    description: 'Bir oyuncuyu yasaklılar listesinden çıkarır.',
  },
  'save-all': {
    title: 'Dünyayı şimdi kaydet',
    description: 'Yüklü tüm chunk ve oyuncu verilerini hemen diske yazar.',
  },
  seed: {
    title: 'Dünya seed’ini göster',
    description: 'Dünyanın sayısal oluşturma kodunu (seed) konsolda gösterir.',
  },
  setworldspawn: {
    title: 'Dünya doğma noktasını ayarla',
    description: 'Yeni oyuncular için varsayılan doğma noktasını belirler.',
  },
  'whitelist-on': {
    title: 'Beyaz listeyi aç',
    description: 'Sadece beyaz listedeki oyuncuların ve operatörlerin girmesine izin verir.',
  },
  'whitelist-off': {
    title: 'Beyaz listeyi kapat',
    description: 'Beyaz liste olmadan herkesin sunucuya katılmasına izin verir.',
  },
  'whitelist-reload': {
    title: 'Beyaz listeyi yenile',
    description: 'Sunucuyu yeniden başlatmadan whitelist.json dosyasını tekrar okur.',
  },
  'kill-items': {
    title: 'Yerdeki eşyaları temizle',
    description: 'Lagı azaltmak için yerde duran tüm düşmüş eşyaları siler.',
  },
  tps: {
    title: 'Sunucu TPS değerini göster',
    description: 'Performansı görmek için saniyedeki tick sayısını (1m, 5m, 15m) gösterir.',
  },
  plugins: {
    title: 'Yüklü eklentileri listele',
    description: 'Yüklü tüm eklentileri ve aktif/pasif durumlarını listeler.',
  },
};

const dictionaries: Record<Lang, CommandTextMap> = {
  en,
  de,
  it,
  es,
  ru,
  fr,
  pt,
  pl,
  ja,
  zh,
  tr,
};

export function getCommandText(lang: Lang, id: string): CommandText {
  return (
    dictionaries[lang]?.[id] ??
    dictionaries.en[id] ?? {
      title: id,
      description: '',
    }
  );
}
