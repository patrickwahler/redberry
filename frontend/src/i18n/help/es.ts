import type { HelpContent } from './types';

export const helpEs: HelpContent = {
  articles: {
    gamemode: {
      title: 'Cambiar de Survival a Creative (y viceversa)',
      summary:
        'En Minecraft, cambiar "gamemode" en Ajustes del Servidor solo afecta por defecto a jugadores nuevos. Quienes ya entraron conservan su modo guardado.',
      bullets: [
        'Al instante mientras corre (sin reiniciar): en la pestaña "Consola y Estado", ejecuta "gamemode creative <Jugador>" (o "gamemode creative @a" para todos los conectados).',
        'Permanente para todos al entrar: en "Ajustes del Servidor", pon "gamemode" en "creative" Y activa "force-gamemode", luego guarda y reinicia el servidor.',
        'Cambiar desde el chat del juego: añádete en "Jugadores y Listas → Operadores (ops)" para poder usar "/gamemode creative" o "/gamemode survival" en el chat.',
      ],
    },
    'whitelist-ops': {
      title: 'Gestionar Lista blanca (Whitelist), Operadores (OP) y Baneos',
      summary:
        'Las nuevas instancias de RedBerry comienzan con la lista blanca desactivada para que tus amigos en la red local puedan entrar de inmediato.',
      bullets: [
        'Activar/desactivar lista blanca en vivo: en "Jugadores y Listas → Lista blanca", usa la casilla superior "Activar lista blanca". Si el servidor está activo, surte efecto al instante sin reiniciar.',
        'Operadores (OP): el nivel 4 otorga permisos completos de administrador (incluidos /stop y /op). El nivel 2 basta para /gamemode, /tp y /give.',
        'Jugadores e IPs baneados: se guardan en banned-players.json y banned-ips.json. También puedes ejecutar "ban <Jugador>" o "pardon <Jugador>" en la consola en vivo.',
      ],
    },
    'seed-reset': {
      title: 'Cambiar la semilla (Seed) o generar un mundo nuevo',
      summary:
        'Minecraft solo lee la semilla (level-seed) la primera vez que crea una nueva carpeta de mundo.',
      bullets: [
        'Para aplicar una semilla nueva o empezar un mundo limpio: indica tu "level-seed" en "Ajustes del Servidor" y cambia "level-name" de "world" a ej. "world2".',
        'Guarda y reinicia el servidor — Minecraft generará enseguida un mundo nuevo en esa carpeta.',
        'Tu carpeta del mundo anterior sigue intacta en el disco para volver cuando quieras.',
      ],
    },
    'engines-bedrock': {
      title: '¿Qué motor de servidor es mejor para Raspberry Pi? (incl. Bedrock / GeyserMC)',
      summary:
        'En Raspberry Pi importan el bajo consumo de RAM y la eficiencia de un solo núcleo — Paper, Purpur, Leaf y Fabric son las mejores opciones.',
      bullets: [
        'PaperMC, Purpur y Leaf: la mejor opción para casi cualquier servidor en Raspberry Pi. Bajo uso de RAM y CPU, 100% compatibles con clientes Vanilla y soporte total de plugins.',
        'Fabric: ideal para mods ligeros de rendimiento en el servidor (como Lithium o FerriteCore). Los modpacks pesados de Forge/NeoForge suelen superar la RAM de una Raspberry Pi.',
        'Jugadores de Bedrock (consola, móvil, tablet): usa un servidor Paper o Purpur e instala el plugin GeyserMC (con Floodgate) para que Bedrock y Java jueguen juntos.',
        '¿Por qué no Folia en Raspberry Pi? Folia solo compensa en servidores grandes con 16+ núcleos de CPU y rompe la compatibilidad con la mayoría de plugins.',
      ],
    },
    performance: {
      title: 'Optimizar rendimiento y carga de CPU en Raspberry Pi',
      summary:
        'Una carga alta de CPU al explorar nuevos chunks es normal en Raspberry Pi — unos pocos ajustes hacen que el servidor vaya mucho más fluido y fresco.',
      bullets: [
        'Prefiere PaperMC sobre Vanilla: PaperMC funciona con clientes normales de Minecraft y reduce el uso de CPU en Raspberry Pi entre 2 y 3 veces.',
        'Distancia de visión y simulación: "view-distance = 8" y "simulation-distance = 6" reducen los chunks activos en un ~60% casi sin diferencia visual.',
        'Cuida tu tarjeta microSD: "sync-chunk-writes = false" evita tirones de E/S al guardar el mundo.',
        'Vigila la temperatura de CPU: por encima de 80 °C la Raspberry Pi reduce su frecuencia — un disipador activo suele mantenerla por debajo de 55 °C.',
      ],
    },
    'multi-instance': {
      title: 'Múltiples instancias simultáneas y RAM-Guard',
      summary:
        'Puedes crear varios mundos de Minecraft y ejecutar varios a la vez en puertos distintos.',
      bullets: [
        'Puertos automáticos: RedBerry asigna puertos libres automáticamente (25565, 25566, 25567 …). Los jugadores se conectan usando "redberry.local:25566" o "<IP-Pi>:25566".',
        'RAM-Guard: antes de iniciar una instancia, RedBerry comprueba la memoria libre más un búfer de seguridad para Linux (512 MB por defecto, configurable en Ajustes).',
        'Si falta memoria, un diálogo te permite detener otra instancia en ejecución al instante.',
      ],
    },
    network: {
      title: 'Conectar con amigos (LAN e Internet)',
      summary:
        'En tu red doméstica, "redberry.local:25565" o la IP local de tu Pi funcionan sin configuración adicional.',
      bullets: [
        'Jugar por Internet: abre en tu router un reenvío de puertos (TCP) solo para tu puerto de Minecraft (ej. 25565 → IP de Raspberry Pi).',
        'Regla de seguridad: nunca expongas el puerto 80 del panel de administración de RedBerry directamente a Internet.',
        'Activa la protección con contraseña en "Ajustes y Actualizaciones" si otros dispositivos comparten tu red.',
      ],
    },
    'java-backups': {
      title: 'Versiones de Java (21 y 25) y Copias de seguridad',
      summary:
        'RedBerry gestiona automáticamente el entorno Java adecuado e incluye copias de seguridad por instancia.',
      bullets: [
        'Java 25 automático: Minecraft 26.x requiere Java 25 mientras que 1.21.x usa Java 21. Si falta Java 25 en la Pi, RedBerry descarga automáticamente Eclipse Temurin 25 (ARM64) en el primer inicio.',
        'Copias de seguridad: usa la pestaña "Copias de seguridad" para crear archivos .tar.gz comprimidos de tu mundo y ajustes cuando quieras.',
        'Restaurar: detén la instancia antes de restaurar una copia para mantener íntegros los archivos del mundo.',
      ],
    },
    'ota-auth': {
      title: 'Actualizaciones en 1 clic (OTA) y Contraseña olvidada',
      summary:
        'Nunca necesitas volver a flashear tu tarjeta SD para actualizar RedBerry — los binarios y tus datos están estrictamente separados.',
      bullets: [
        'Actualizaciones seguras: los binarios de RedBerry viven en /opt/redberry, mientras que todos los mundos, ajustes y copias están en /var/lib/redberry y nunca se sobrescriben.',
        'Reversión automática: si una nueva versión falla al reiniciar, el watchdog restaura automáticamente el binario anterior.',
        '¿Olvidaste tu contraseña de administrador? Conéctate por SSH a la Pi y ejecuta "sudo -u redberry /opt/redberry/redberry --data-dir /var/lib/redberry --reset-auth".',
      ],
    },
  },
  commands: {
    'gamemode-creative': 'Cambia a un jugador al modo Creativo inmediatamente',
    'gamemode-survival': 'Cambia a todos los jugadores conectados al modo Supervivencia',
    op: 'Otorga permisos de operador (admin) a un jugador',
    'whitelist-toggle': 'Activa o desactiva la lista blanca en vivo',
    'whitelist-add': 'Añade un jugador a la lista blanca en vivo',
    'time-day': 'Establece la hora del mundo a la mañana / día',
    'weather-clear': 'Despeja la lluvia o tormentas inmediatamente',
    difficulty: 'Cambia la dificultad mientras el servidor está en marcha',
    'save-all': 'Guarda el mundo en el disco inmediatamente',
  },
};
