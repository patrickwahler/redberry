import { SITE } from '../data/site';
import type { Translations } from './types';

export const es: Translations = {
  meta: {
    tagline: 'Software Open-Source de Servidor Minecraft para Raspberry Pi',
    keywords:
      'servidor Minecraft Raspberry Pi, Raspberry Pi 5 servidor Minecraft, Raspberry Pi 4 servidor Minecraft, PaperMC Purpur Leaf Fabric Vanilla Raspberry Pi, Java 21 Java 25 ARM64, panel Minecraft self-hosted, imagen Raspberry Pi OS img.xz, RedBerry Minecraft',
    pages: {
      home: {
        title: 'Inicio',
        description:
          'RedBerry convierte tu Raspberry Pi 4 o 5 en un servidor de Minecraft ligero y de código abierto con 5 motores (PaperMC, Purpur, Leaf, Fabric, Vanilla) y Java 21 y 25 automáticos.',
      },
      guide: {
        title: 'Guía Paso a Paso',
        description:
          'Guía para principiantes de RedBerry: graba la tarjeta SD con Raspberry Pi Imager, abre redberry.local, inicia tu primer servidor de Minecraft y usa actualizaciones OTA en 1 clic.',
      },
      hardware: {
        title: 'Lista de Hardware',
        description:
          'Hardware recomendado para un servidor Minecraft RedBerry en Raspberry Pi: Raspberry Pi 4/5, tarjeta microSD A2, fuente oficial, refrigeración activa y Ethernet Gigabit.',
      },
      download: {
        title: 'Descargar',
        description: `Descarga la imagen oficial de RedBerry para Raspberry Pi (${SITE.imageFilename}) desde GitHub Releases — con verificación SHA256 y lista de cambios.`,
      },
    },
  },
  a11y: {
    skipToMain: 'Saltar al contenido principal',
    homeAriaLabel: 'RedBerry Inicio',
    primaryNav: 'Navegación principal',
    languageSwitcher: 'Selección de idioma',
    themeSwitchToDark: 'Cambiar al tema oscuro',
    themeSwitchToLight: 'Cambiar al tema claro',
    themeLabelDark: 'Oscuro',
    themeLabelLight: 'Claro',
    menuButton: 'Menú',
    copyButton: 'Copiar',
    copiedButton: 'Copiado',
    copySuccess: 'Comando copiado al portapapeles.',
    copyError: 'No se pudo copiar. Selecciona y copia el texto manualmente.',
    heroStatsLabel: 'Características destacadas',
    previewLabel: 'Vista de ejemplo del panel de RedBerry',
    osTabsLabel: 'Sistema operativo para Raspberry Pi Imager',
  },
  nav: {
    home: 'Inicio',
    guide: 'Guía',
    hardware: 'Hardware',
    download: 'Descargar',
    github: 'GitHub',
  },
  footer: {
    brandHeading: `${SITE.name} — SO Minecraft Open-Source`,
    brandSummaryBeforeLicense:
      'Software gratuito y ligero de servidor Minecraft para Raspberry Pi 4 y 5. Publicado bajo la ',
    licenseName: 'Licencia MIT',
    brandSummaryAfterLicense: '.',
    docsHeading: 'Documentación',
    docLinks: {
      home: 'Inicio',
      guide: 'Guía Paso a Paso',
      hardware: 'Lista de Hardware',
      download: 'Descargar Imagen',
    },
    communityHeading: 'Código Abierto y Comunidad',
    communityLinks: {
      github: 'Repositorio en GitHub',
      contributing: 'Guía de Contribución',
      releases: 'Versiones y Cambios',
      sponsors: 'Patrocinar el Proyecto',
    },
    bottomLeft: 'RedBerry es 100 % Open Source (Licencia MIT) — sin suscripciones ni muros de pago.',
    bottomRight:
      'Minecraft es una marca comercial de Mojang AB. Sin afiliación oficial con Mojang ni Raspberry Pi.',
  },
  sponsor: {
    badge: '100 % Open Source · Licencia MIT',
    heading: 'Gratis para todos — creado en abierto',
    description:
      'RedBerry es totalmente de código abierto, sin anuncios y sin muros de pago. Si RedBerry te ahorra tiempo o da vida a tu comunidad, puedes apoyar el proyecto con una estrella en GitHub, un pull request o una donación opcional para hardware de pruebas y alojamiento.',
    contributeGithub: 'Contribuir en GitHub',
    githubSponsors: 'GitHub Sponsors',
    supportKofi: 'Apoyar en Ko-fi',
    creatorSite: 'bitekenny.com',
  },
  home: {
    heroBadge: `Open Source · Licencia MIT · Raspberry Pi 4 & 5 · ${SITE.version}`,
    heroTitle: 'Convierte tu Raspberry Pi en un servidor de Minecraft — listo en 5 minutos.',
    heroLeadBeforeCode:
      'RedBerry es una imagen de sistema ligera y totalmente gratuita para tu Raspberry Pi. Graba la tarjeta SD, conéctala y gestiona mundos PaperMC, Purpur, Leaf, Fabric o Vanilla desde tu navegador en ',
    heroLeadAfterCode: '.',
    ctaDownload: `Descargar Imagen (${SITE.version})`,
    ctaGuide: 'Guía Paso a Paso',
    stats: [
      { value: '~20 MB', label: 'RAM usada por el backend Go' },
      { value: '5 Motores', label: 'Paper, Purpur, Leaf, Fabric, Vanilla' },
      { value: 'Java 21 y 25', label: 'Selección automática de runtime' },
      { value: 'UI EN / DE', label: 'Panel bilingüe WCAG 2.2 AA' },
    ],
    preview: {
      cpuLabel: 'Carga CPU',
      ramLabel: 'RAM Libre',
      tempLabel: 'Temperatura',
      instance1Name: 'Supervivencia Familiar',
      instance1Meta: 'PaperMC 1.21.4 · Puerto 25565 · 3,0 GB RAM',
      instance1Status: 'En línea · 5/12',
      instance2Name: 'Laboratorio Fabric',
      instance2Meta: 'Fabric 1.21.4 · Puerto 25566 · 2,0 GB RAM',
      instance2Status: 'Detenido',
    },
    featuresHeading: 'Diseñado para el máximo rendimiento en Raspberry Pi',
    featuresSubtitle:
      'Sin pilas web pesadas, sin sobrecarga de Docker y sin necesidad de terminal: RedBerry aprovecha al máximo tu Raspberry Pi.',
    features: [
      {
        num: '01',
        title: 'Plug & Play',
        codeBadge: '.img.xz',
        description:
          'Imagen de 64 bits lista para grabar con Raspberry Pi Imager: Java 21 y 25 automáticos, mDNS (redberry.local) y el servicio del servidor funcionan desde el primer arranque.',
      },
      {
        num: '02',
        title: 'Backend Go de ~20 MB de RAM',
        description:
          'Un único binario estático en Go consume memoria mínima y casi cero CPU en reposo, dejando toda la RAM posible para tus mundos de Minecraft.',
      },
      {
        num: '03',
        title: 'Multi-Instancia y RAM Guard',
        description:
          'Ejecuta varios servidores de Minecraft en paralelo en puertos distintos. El RAM Guard integrado evita la saturación de memoria para mantener tu Pi estable.',
      },
      {
        num: '04',
        title: '5 Motores y Java 21/25 Automático',
        description:
          'Instala PaperMC, Purpur, Leaf, Fabric o Vanilla oficial desde el navegador. RedBerry elige automáticamente Java 21 o Java 25 según tu versión de Minecraft.',
      },
      {
        num: '05',
        title: 'Actualizaciones OTA en 1 Clic',
        description:
          'Actualiza RedBerry desde la interfaz web. Los binarios (/opt/redberry) y tus mundos (/var/lib/redberry) están separados, con verificación SHA256 y reversión automática.',
      },
      {
        num: '06',
        title: 'Panel Bilingüe EN/DE y WCAG 2.2 AA',
        description:
          'El panel web está disponible en inglés y alemán, con modos Claro y Oscuro de alto contraste, navegación completa por teclado y diseño adaptable.',
      },
    ],
    quickstartHeading: 'De una tarjeta SD vacía a jugar en 3 pasos',
    quickstartSubtitle: 'Sin conocimientos de Linux y sin escribir un solo comando en terminal.',
    quickstartSteps: [
      {
        num: '1',
        title: 'Graba la imagen',
        description: `Descarga ${SITE.imageFilename} y grábala en tu tarjeta microSD con el Raspberry Pi Imager oficial.`,
      },
      {
        num: '2',
        title: 'Conecta y arranca',
        description:
          'Inserta la microSD, conecta el cable Ethernet y la fuente USB-C, y espera 1–2 minutos mientras termina el primer arranque.',
      },
      {
        num: '3',
        title: 'Crea y juega',
        description:
          'Abre http://redberry.local, elige uno de los 5 motores (PaperMC, Purpur, Leaf, Fabric o Vanilla), acepta el EULA y conéctate desde Minecraft.',
      },
    ],
    quickstartCta: 'Leer la Guía Paso a Paso Completa',
    hardwareHeading: 'Lo que necesitas: Lista de Hardware',
    hardwareSubtitle:
      'Para un funcionamiento fiable 24/7 sin mundos dañados recomendamos estos cinco componentes. Consulta la página de hardware para comparar Pi 4 y Pi 5.',
    hardwareCta: 'Ver Lista Completa de Hardware y Recomendaciones',
  },
  hardware: {
    badge: 'Hardware Recomendado · Raspberry Pi 4 & 5',
    heading: 'Lista de Hardware para Tu Servidor de Minecraft',
    lead: 'RedBerry funciona en cualquier Raspberry Pi 4 o Raspberry Pi 5 de 64 bits. Combinar la placa con una buena fuente de alimentación, refrigeración activa y una microSD A2 rápida mantiene el servidor estable 24/7.',
    checklistHeading: 'Los 5 Componentes Esenciales',
    disclosureStrong: 'Nota de transparencia:',
    disclosureBeforeStar: ' Los enlaces marcados con ',
    disclosureAfterStar:
      ' son enlaces de afiliado a hardware recomendado sin coste adicional para ti. RedBerry es y siempre será 100 % gratuito y open source.',
    comparisonHeading: '¿Qué Raspberry Pi encaja con tu grupo de jugadores?',
    comparisonSubtitleBefore:
      'Referencia orientativa para versiones modernas de Minecraft (1.21+) con PaperMC, Purpur o Leaf y distancia de visión equilibrada (de ',
    comparisonSubtitleBetween: ' a ',
    comparisonSubtitleAfter: ').',
    tableCaption: 'Comparativa de rendimiento de modelos Raspberry Pi compatibles con RedBerry',
    tableHeaders: {
      model: 'Modelo',
      players: 'Jugadores Recomendados',
      instances: 'Instancias Simultáneas',
      power: 'Consumo Típico',
      summary: 'Resumen',
    },
    comparisonRows: [
      {
        model: 'Raspberry Pi 4 (4 GB)',
        players: '4–8 jugadores',
        instances: '1 instancia (hasta ~2,8 GB RAM)',
        power: '~4–6 W',
        summary: 'Buen punto de entrada para grupos pequeños de amigos',
      },
      {
        model: 'Raspberry Pi 4 (8 GB)',
        players: '6–12 jugadores',
        instances: '1–2 instancias',
        power: '~5–7 W',
        summary: 'Margen extra para copias de seguridad y un segundo mundo',
      },
      {
        model: 'Raspberry Pi 5 (4 GB)',
        players: '6–12 jugadores',
        instances: '1 instancia (hasta ~2,8 GB RAM)',
        power: '~5–9 W',
        summary: 'Generación de chunks y guardados mucho más rápidos',
      },
      {
        model: 'Raspberry Pi 5 (8 GB)',
        players: '10–20+ jugadores',
        instances: '2–3 instancias simultáneas',
        power: '~6–10 W',
        summary: 'Mejor opción general para un rendimiento fluido',
      },
    ],
    ctaDownload: 'Descargar Imagen de RedBerry',
    ctaGuide: 'Continuar a la Guía',
    items: [
      {
        id: 'raspberry-pi',
        title: 'Raspberry Pi 5 (8 GB) o Pi 4 (4–8 GB)',
        category: 'Hardware Recomendado',
        badge: 'Placa Base',
        summary:
          'Una Raspberry Pi 5 de 8 GB ofrece la mejor generación de chunks y soporta varias instancias de Minecraft a la vez. Una Raspberry Pi 4 (4 u 8 GB) funciona genial para grupos más pequeños.',
        specs: [
          '4 GB RAM: ideal para 1 servidor con 4–8 jugadores',
          '8 GB RAM: ideal para 8–20+ jugadores o alojamiento multi-instancia',
          'CPU ARMv8 de 64 bits (Raspberry Pi 4 y Pi 5 con soporte oficial)',
        ],
        affiliateLabel: 'Ver Raspberry Pi 5 (8 GB) *',
      },
      {
        id: 'microsd',
        title: 'Tarjeta microSD (32 GB+ Clase A2)',
        category: 'Hardware Recomendado',
        badge: 'Almacenamiento',
        summary:
          'Minecraft escribe chunks y copias de seguridad constantemente. Una tarjeta rápida clase A2 (como SanDisk Extreme o Samsung PRO Plus) evita tirones al guardar y dura mucho más.',
        specs: [
          'Al menos 32 GB (64 GB recomendados si guardas copias frecuentes)',
          'Application Performance Class A2 y UHS-I U3 / V30',
          'Durabilidad de marca fiable para proteger tus mundos',
        ],
        affiliateLabel: 'Ver SanDisk Extreme 64 GB A2 *',
      },
      {
        id: 'power-supply',
        title: 'Fuente USB-C Oficial (27 W Pi 5 / 15 W Pi 4)',
        category: 'Hardware Recomendado',
        badge: 'Alimentación',
        summary:
          'Los cargadores de móvil suelen perder voltaje bajo carga intensa. Una fuente oficial de Raspberry Pi protege tu servidor contra reinicios inesperados y mundos corruptos.',
        specs: [
          'Raspberry Pi 5: Fuente oficial USB-C PD de 27 W (5 V / 5 A)',
          'Raspberry Pi 4: Fuente oficial USB-C de 15 W (5,1 V / 3 A)',
          'Diseñada para un funcionamiento continuo 24/7',
        ],
        affiliateLabel: 'Ver Kit Inicio Pi 5 (incl. Fuente y Cooler) *',
      },
      {
        id: 'cooling',
        title: 'Refrigeración Activa y Carcasa (Active Cooler)',
        category: 'Hardware Recomendado',
        badge: 'Refrigeración',
        summary:
          'Generar nuevos chunks exige mucho a la CPU. La refrigeración activa evita la reducción térmica y mantiene tu servidor estable a 20 TPS.',
        specs: [
          'Pi 5: Raspberry Pi Active Cooler oficial o carcasa ventilada',
          'Pi 4: Carcasa disipadora de aluminio o con ventilador',
          'RedBerry muestra la temperatura de la CPU en vivo en el panel',
        ],
        affiliateLabel: 'Ver Kit Pi 5 4 GB (incl. Carcasa y Cooler) *',
      },
      {
        id: 'ethernet',
        title: 'Cable Ethernet Gigabit (Cat 6)',
        category: 'Hardware Recomendado',
        badge: 'Red',
        summary:
          'Conectar directamente al router te da el menor ping, cero pérdida de paquetes y acceso inmediato plug-and-play en http://redberry.local sin configurar Wi-Fi.',
        specs: [
          'Cable de red Cat 6 o Cat 6a (1–3 metros según la ubicación del router)',
          'Plug & Play: DHCP + mDNS funcionan automáticamente al iniciar',
          'Latencia mucho más estable que por Wi-Fi para todos los jugadores',
        ],
        affiliateLabel: 'Leer Notas de Red',
      },
    ],
  },
  guide: {
    badge: 'Tiempo estimado: ~5–10 minutos · Sin experiencia en Linux',
    heading: 'Guía de Instalación Paso a Paso',
    lead: 'Seis pasos sencillos para pasar de una tarjeta microSD vacía a un servidor de Minecraft funcionando en tu Raspberry Pi 4 o Raspberry Pi 5.',
    stepsHeading: 'Instalación en 6 Pasos',
    step1: {
      titleBeforeCode: 'Descarga la imagen de RedBerry (',
      titleAfterCode: ')',
      bodyBeforeLink: `Descarga el archivo de imagen más reciente ${SITE.imageFilename} desde nuestra `,
      bodyLinkText: 'página de Descarga',
      bodyAfterLink: ' o directamente desde GitHub Releases.',
      calloutTitle: 'Consejo: no descomprimas el archivo',
      calloutBodyBeforeStrong: 'No hace ',
      calloutStrong: 'falta',
      calloutBodyAfterStrong:
        ' descomprimir el archivo .img.xz antes. Raspberry Pi Imager lee directamente imágenes comprimidas .img.xz.',
      btnDownload: 'Ir a la Página de Descarga',
      btnImager: 'Descargar Raspberry Pi Imager',
    },
    step2: {
      title: 'Graba tu microSD con Raspberry Pi Imager',
      introBeforeStrong:
        'Inserta tu tarjeta microSD (32 GB o más) en tu ordenador y abre el programa oficial ',
      introStrong: 'Raspberry Pi Imager',
      introAfterStrong: '. Selecciona tu sistema operativo abajo:',
      tabs: {
        windows: 'Windows',
        macos: 'macOS',
        linux: 'Linux',
      },
      windowsSteps: [
        'Ejecuta el instalador .exe de Raspberry Pi Imager y abre la aplicación.',
        'En Dispositivo Raspberry Pi elige Raspberry Pi 5 o Raspberry Pi 4.',
        'Haz clic en Elegir SO, baja hasta el final y selecciona Usar imagen personalizada.',
        `Elige el archivo ${SITE.imageFilename} que descargaste en tu carpeta de Descargas.`,
        'Haz clic en Elegir Almacenamiento y selecciona tu tarjeta microSD (se borrarán todos los datos previos).',
        'Haz clic en Siguiente. Cuando pregunte si deseas aplicar ajustes personalizados de SO, elige No — RedBerry ya viene preconfigurado.',
        'Espera a que finalicen la escritura y la verificación, y expulsa la tarjeta de forma segura.',
      ],
      macosSteps: [
        'Abre el archivo .dmg de Raspberry Pi Imager, arrastra la app a Aplicaciones y ábrela.',
        'Selecciona tu modelo de Raspberry Pi (Pi 5 o Pi 4).',
        `Haz clic en Elegir SO → baja al final → Usar imagen personalizada y selecciona ${SITE.imageFilename}.`,
        'Haz clic en Elegir Almacenamiento y selecciona tu tarjeta microSD.',
        'Haz clic en Siguiente y elige No en la personalización de SO (no hace falta configurar SSH).',
        'Introduce tu contraseña de administrador de macOS si se solicita permiso para escribir en el disco.',
        'Al terminar, macOS desmonta la tarjeta automáticamente para que puedas retirarla.',
      ],
      linuxSteps: [
        'Instala Raspberry Pi Imager con tu gestor de paquetes (por ejemplo sudo apt install rpi-imager o Flatpak) y ejecuta rpi-imager.',
        'Selecciona tu modelo de Raspberry Pi (Pi 5 o Pi 4).',
        `Elige Elegir SO → Usar imagen personalizada → ${SITE.imageFilename}.`,
        'Selecciona tu tarjeta microSD en Elegir Almacenamiento.',
        'Haz clic en Siguiente y selecciona No en la personalización de SO — RedBerry configura red, mDNS y servicios automáticamente.',
        'Espera a que termine la verificación y retira la tarjeta microSD.',
      ],
      calloutTitle: 'Sin configuración SSH manual',
      calloutBody:
        'No necesitas activar SSH ni crear un usuario Linux en Raspberry Pi Imager. RedBerry arranca directamente como un servidor listo para usar con su panel web.',
    },
    step3: {
      title: 'Inserta la SD, conecta los cables y espera 1–2 minutos',
      items: [
        'Inserta la tarjeta microSD grabada en tu Raspberry Pi.',
        'Conecta la Raspberry Pi a tu router o switch mediante un cable Ethernet.',
        'Conecta por último la fuente de alimentación USB-C oficial. La Pi arrancará automáticamente.',
        'Espera entre 1 y 2 minutos en el primer arranque: RedBerry expande automáticamente el sistema de archivos a toda la microSD e inicia el servicio.',
      ],
    },
    step4: {
      titleBeforeCode: 'Abre ',
      titleAfterCode: ' en tu Navegador',
      intro:
        'Desde cualquier ordenador, móvil o tablet conectado a la misma red local, abre el navegador y entra en:',
      codeHeader: 'Dirección web en tu red local',
      noPasswordBeforeStrong:
        'Para que el primer inicio sea inmediato, RedBerry arranca en tu red local ',
      noPasswordStrong: 'sin pedir contraseña',
      noPasswordAfterStrong:
        '. Entrarás directamente al panel de administración bilingüe (EN/DE).',
      calloutTitleBeforeCode: 'Si ',
      calloutTitleAfterCode: ' no carga',
      calloutBodyBeforeCode1: 'Abre el panel de tu router, busca el dispositivo llamado ',
      calloutBodyBetween:
        ' en la lista de equipos conectados y escribe su dirección IP en el navegador — por ejemplo ',
      calloutBodyAfterCode2: '.',
    },
    step5: {
      title: 'Crea Tu Primera Instancia de Minecraft, Inicia y Únete',
      items: [
        'En el panel de RedBerry haz clic en Crear Nueva Instancia.',
        'Elige un nombre (p. ej. Mundo Survival) y selecciona el motor: PaperMC, Purpur, Leaf, Fabric o Vanilla.',
        'Elige la versión de Minecraft y la RAM — RedBerry selecciona automáticamente Java 21 o Java 25 y RAM Guard sugiere un límite seguro.',
        'Marca la casilla para aceptar el EULA de Mojang Minecraft y haz clic en Crear.',
        'Haz clic en Iniciar — RedBerry descarga el archivo JAR del servidor y genera el mundo (el primer inicio tarda 1–3 minutos).',
        'Abre Minecraft Java Edition → Multijugador → Añadir servidor y escribe redberry.local:25565 (o TU-IP-PI:25565).',
      ],
    },
    step6: {
      title: 'Opcional: Activar Contraseña y Actualizaciones OTA en 1 Clic',
      intro:
        'Cuando tu mundo ya esté funcionando, puedes gestionar seguridad y actualizaciones desde el navegador:',
      authStrong: 'Activar Inicio de Sesión Admin:',
      authBody:
        ' Ve a Sistema → Seguridad para definir usuario y contraseña (cifrada con Argon2id) si deseas restringir el acceso en tu red.',
      otaStrong: 'Actualizaciones OTA en 1 Clic:',
      otaBody:
        ' En Sistema → Actualizaciones, RedBerry busca nuevas versiones y actualiza con un solo clic. Tus mundos, copias y ajustes viven en /var/lib/redberry, separados de la aplicación en /opt/redberry — con reversión automática si falla la comprobación.',
    },
    faqHeading: 'Preguntas Frecuentes (FAQ)',
    faqSubtitle: 'Respuestas sobre actualizaciones, red, múltiples instancias y jugar con amigos.',
    faqs: [
      {
        question: '¿De verdad se conservan mis mundos de Minecraft al actualizar en 1 clic?',
        answer:
          'Sí. RedBerry separa estrictamente los binarios (/opt/redberry) de los datos del usuario (/var/lib/redberry). Durante una actualización OTA los servidores se guardan correctamente, el binario se reemplaza de forma atómica y una comprobación verifica la nueva versión. Si algo falla, RedBerry vuelve automáticamente a la versión anterior.',
      },
      {
        question: '¿Cómo encuentro la IP de mi Pi si redberry.local no resuelve?',
        answer:
          'Algunos routers o redes no reenvían automáticamente las consultas mDNS (.local). Abre el panel de tu router (normalmente 192.168.1.1 o 192.168.0.1) y busca el nombre de equipo redberry en la lista DHCP. Puedes usar esa dirección IPv4 directamente en tu navegador y en Minecraft.',
      },
      {
        question: '¿Puedo ejecutar varios servidores de Minecraft a la vez?',
        answer:
          '¡Sí! Cada instancia usa su propio puerto (por ejemplo 25565, 25566, 25567) y puede emplear un motor diferente (PaperMC, Purpur, Leaf, Fabric o Vanilla). Antes de iniciar, RAM Guard comprueba la memoria libre y una reserva de seguridad para que tu Raspberry Pi no se quede sin RAM.',
      },
      {
        question: '¿Cómo pueden unirse amigos desde fuera de mi red doméstica?',
        answer:
          'Por defecto RedBerry solo es accesible en tu red local. Para invitar amigos por Internet puedes redirigir el puerto TCP 25565 en tu router hacia la IP de la Raspberry Pi o — aún más seguro — usar una VPN como WireGuard. Nunca expongas el puerto 80 del panel directamente a Internet.',
      },
      {
        question: '¿Puedo usar RedBerry por Wi-Fi en lugar de Ethernet?',
        answer:
          'Recomendamos Ethernet para el menor ping y cero pérdida de paquetes. Si aun así prefieres Wi-Fi, puedes introducir únicamente tus credenciales Wi-Fi en la personalización de SO de Raspberry Pi Imager antes de grabar la tarjeta.',
      },
    ],
  },
  download: {
    badgePrefix: 'Última Versión · ',
    heading: 'Descargar RedBerry',
    lead: 'Imagen SD de 64 bits lista para grabar en Raspberry Pi 4 y Raspberry Pi 5. Alojada directamente en GitHub Releases — gratuita, sin anuncios y open source.',
    cardBadge: 'Descarga Recomendada · ARM64',
    cardDescription:
      'Incluye Raspberry Pi OS Lite (64 bits), runtimes automáticos Java 21 y 25, mDNS (redberry.local), el ligero backend Go de RedBerry y el panel web bilingüe EN/DE accesible WCAG 2.2 AA.',
    meta: {
      versionLabel: 'Versión:',
      archLabel: 'Arquitectura:',
      archValue: '64-bit ARM64 (Pi 4 y Pi 5)',
      formatLabel: 'Formato:',
      formatAfterCode: ' (grabar directamente con Raspberry Pi Imager)',
      licenseLabel: 'Licencia:',
      licenseValue: 'MIT (Open Source)',
    },
    btnDownloadPrefix: 'Descargar ',
    btnDownloadSuffix: ' en GitHub Releases',
    btnGuide: 'Leer la Guía',
    otaCalloutTitle: '¿Ya usas RedBerry?',
    otaCalloutBeforeStrong: '¡No necesitas ',
    otaCalloutStrong: 'volver a grabar',
    otaCalloutAfterStrong:
      ' tu tarjeta SD! Abre http://redberry.local y actualiza desde Sistema → Actualizaciones con el actualizador OTA en 1 clic. Todos los mundos en /var/lib/redberry se conservan.',
    shaHeading: 'Verificar Integridad (Suma SHA256)',
    shaIntroBeforeCode: 'Cada lanzamiento en GitHub incluye un archivo ',
    shaIntroAfterCode:
      ' para comprobar que tu descarga está completa y sin alteraciones antes de grabarla:',
    shaWindows: 'Windows (PowerShell)',
    shaMacos: 'macOS (Terminal)',
    shaLinux: 'Linux (Terminal)',
    changelogHeading: 'Lista de Cambios y Actualizaciones OTA',
    changelogBadgeSuffix: ' · Última Versión',
    changelogItems: [
      '5 motores de servidor Minecraft integrados en la interfaz: PaperMC, Purpur, Leaf, Fabric y Vanilla.',
      'Selección automática de Java 21 y Java 25 según la versión de Minecraft elegida.',
      'Panel de administración bilingüe inglés/alemán (EN/DE) conforme a WCAG 2.2 AA con modos Claro y Oscuro.',
      'Backend Go ligero (~20 MB RAM) con SQLite, telemetría en vivo (CPU, RAM, temperatura), consola WebSocket y RAM Guard.',
      'Editor completo de server.properties, gestión de whitelist/ops/baneos, copias programadas y acceso opcional Argon2id.',
      'Actualizador OTA en 1 clic seguro para datos con verificación SHA256 y reversión automática.',
    ],
    btnAllReleases: 'Ver Todas las Notas de Versión en GitHub',
  },
};
