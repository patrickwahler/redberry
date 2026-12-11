import { SITE } from '../data/site';
import type { Translations } from './types';

export const fr: Translations = {
  meta: {
    tagline: 'Logiciel serveur Minecraft Open Source pour Raspberry Pi',
    keywords:
      'serveur Minecraft Raspberry Pi, Raspberry Pi 5 serveur Minecraft, Raspberry Pi 4 serveur Minecraft, PaperMC Purpur Leaf Fabric Vanilla Raspberry Pi, Java 21 Java 25 ARM64, panneau Minecraft auto-hébergé, image Raspberry Pi OS img.xz, RedBerry Minecraft',
    pages: {
      home: {
        title: 'Accueil',
        description:
          'RedBerry transforme votre Raspberry Pi 4 ou 5 en un serveur Minecraft léger et open source avec 5 moteurs (PaperMC, Purpur, Leaf, Fabric, Vanilla) et Java 21 & 25 automatiques — flashez, démarrez et jouez.',
      },
      guide: {
        title: 'Guide d’installation pas à pas',
        description:
          'Guide RedBerry accessible aux débutants : flashez votre carte SD avec Raspberry Pi Imager, ouvrez redberry.local, lancez votre premier serveur Minecraft et profitez des mises à jour OTA en 1 clic.',
      },
      hardware: {
        title: 'Liste du matériel',
        description:
          'Matériel recommandé pour héberger un serveur Minecraft RedBerry sur Raspberry Pi : Raspberry Pi 4/5, carte microSD A2, alimentation officielle, refroidissement actif et Ethernet Gigabit.',
      },
      download: {
        title: 'Téléchargement',
        description: `Téléchargez l’image officielle RedBerry pour Raspberry Pi (${SITE.imageFilename}) depuis GitHub Releases — avec vérification SHA256 et journal des modifications.`,
      },
    },
  },
  a11y: {
    skipToMain: 'Aller au contenu principal',
    homeAriaLabel: 'Accueil RedBerry',
    primaryNav: 'Navigation principale',
    languageSwitcher: 'Choix de la langue',
    themeSwitchToDark: 'Passer au thème sombre',
    themeSwitchToLight: 'Passer au thème clair',
    themeLabelDark: 'Sombre',
    themeLabelLight: 'Clair',
    menuButton: 'Menu',
    copyButton: 'Copier',
    copiedButton: 'Copié',
    copySuccess: 'Commande copiée dans le presse-papiers.',
    copyError: 'Échec de la copie. Veuillez sélectionner et copier le texte manuellement.',
    heroStatsLabel: 'Points clés',
    previewLabel: 'Aperçu du tableau de bord RedBerry',
    osTabsLabel: 'Système d’exploitation pour Raspberry Pi Imager',
  },
  nav: {
    home: 'Accueil',
    guide: 'Guide',
    hardware: 'Matériel',
    download: 'Téléchargement',
    github: 'GitHub',
  },
  footer: {
    brandHeading: `${SITE.name} — OS Minecraft Open Source`,
    brandSummaryBeforeLicense:
      'Logiciel serveur Minecraft gratuit et léger pour Raspberry Pi 4 & 5. Publié sous ',
    licenseName: 'licence MIT',
    brandSummaryAfterLicense: '.',
    docsHeading: 'Documentation',
    docLinks: {
      home: 'Accueil',
      guide: 'Guide d’installation pas à pas',
      hardware: 'Liste du matériel',
      download: 'Télécharger l’image',
    },
    communityHeading: 'Open Source & Communauté',
    communityLinks: {
      github: 'Dépôt GitHub',
      contributing: 'Guide de contribution',
      releases: 'Versions & Changelog',
      sponsors: 'Soutenir le projet',
    },
    bottomLeft: 'RedBerry est 100 % Open Source (licence MIT) — sans abonnement, sans paywall.',
    bottomRight:
      'Minecraft est une marque déposée de Mojang AB. Non affilié officiellement à Mojang ni à Raspberry Pi.',
  },
  sponsor: {
    badge: '100 % Open Source · Licence MIT',
    heading: 'Gratuit pour tous — développé en toute transparence',
    description:
      'RedBerry est entièrement open source, sans publicité et sans paywall. Si RedBerry vous fait gagner du temps ou fait tourner le serveur de votre communauté, vous pouvez soutenir le projet avec une étoile GitHub, une pull request ou un don facultatif pour le matériel de test et l’hébergement.',
    contributeGithub: 'Contribuer sur GitHub',
    githubSponsors: 'GitHub Sponsors',
    supportKofi: 'Soutenir sur Ko-fi',
    creatorSite: 'bitekenny.com',
  },
  home: {
    heroBadge: `Open Source · Licence MIT · Raspberry Pi 4 & 5 · ${SITE.version}`,
    heroTitle: 'Transformez votre Raspberry Pi en serveur Minecraft — prêt en 5 minutes.',
    heroLeadBeforeCode:
      'RedBerry est une image système légère et entièrement gratuite pour votre Raspberry Pi. Flashez votre carte SD, branchez-la et gérez vos mondes PaperMC, Purpur, Leaf, Fabric ou Vanilla directement depuis votre navigateur sur ',
    heroLeadAfterCode: '.',
    ctaDownload: `Télécharger l’image (${SITE.version})`,
    ctaGuide: 'Guide d’installation pas à pas',
    stats: [
      { value: '~20 Mo', label: 'RAM utilisée par le backend Go' },
      { value: '5 moteurs', label: 'Paper, Purpur, Leaf, Fabric, Vanilla' },
      { value: 'Java 21 & 25', label: 'Sélection automatique du runtime' },
      { value: 'UI EN / DE', label: 'Panneau bilingue WCAG 2.2 AA' },
    ],
    preview: {
      cpuLabel: 'Charge CPU',
      ramLabel: 'RAM libre',
      tempLabel: 'Température',
      instance1Name: 'Survie Famille',
      instance1Meta: 'PaperMC 1.21.4 · Port 25565 · 3,0 Go RAM',
      instance1Status: 'En ligne · 5/12',
      instance2Name: 'Labo Fabric Moddé',
      instance2Meta: 'Fabric 1.21.4 · Port 25566 · 2,0 Go RAM',
      instance2Status: 'Arrêté',
    },
    featuresHeading: 'Conçu pour des performances maximales sur Raspberry Pi',
    featuresSubtitle:
      'Pas de pile web lourde, pas de surcharge Docker et aucun terminal requis : RedBerry tire le meilleur parti de votre Raspberry Pi.',
    features: [
      {
        num: '01',
        title: 'Plug & Play',
        codeBadge: '.img.xz',
        description:
          'Image Raspberry Pi 64 bits prête à flasher. Écrivez-la avec Raspberry Pi Imager — Java 21 & 25 automatiques, mDNS (redberry.local) et le service serveur fonctionnent immédiatement.',
      },
      {
        num: '02',
        title: 'Backend Go ~20 Mo de RAM',
        description:
          'Le binaire Go statique unique consomme très peu de mémoire et presque aucun CPU au repos, laissant un maximum de RAM disponible pour vos mondes Minecraft.',
      },
      {
        num: '03',
        title: 'Multi-instance & RAM Guard',
        description:
          'Exécutez plusieurs serveurs Minecraft simultanément sur des ports distincts. Le RAM Guard intégré empêche la surcharge mémoire afin que votre Pi reste parfaitement stable.',
      },
      {
        num: '04',
        title: '5 moteurs & Java 21/25 auto',
        description:
          'Installez PaperMC, Purpur, Leaf, Fabric ou Vanilla officiel directement dans le navigateur. RedBerry choisit automatiquement Java 21 ou Java 25 selon votre version de Minecraft.',
      },
      {
        num: '05',
        title: 'Mises à jour OTA en 1 clic',
        description:
          'Mettez à jour RedBerry directement depuis l’interface web. Les binaires (/opt/redberry) et vos mondes (/var/lib/redberry) sont strictement séparés, avec vérification SHA256 et retour arrière automatique.',
      },
      {
        num: '06',
        title: 'Bilingue EN/DE & WCAG 2.2 AA',
        description:
          'Le panneau d’administration web est disponible en anglais et en allemand avec modes clair et sombre à fort contraste, navigation complète au clavier et mise en page adaptative.',
      },
    ],
    quickstartHeading: 'D’une carte SD vierge au jeu en 3 étapes',
    quickstartSubtitle: 'Aucune expérience Linux requise et pas une seule commande terminal à saisir.',
    quickstartSteps: [
      {
        num: '1',
        title: 'Flashez l’image',
        description: `Téléchargez ${SITE.imageFilename} et flashez-la sur votre carte microSD avec l’outil officiel Raspberry Pi Imager.`,
      },
      {
        num: '2',
        title: 'Branchez et démarrez',
        description:
          'Insérez la carte microSD, branchez le câble Ethernet et l’alimentation USB-C, puis patientez 1 à 2 minutes pour le premier démarrage.',
      },
      {
        num: '3',
        title: 'Créez et jouez',
        description:
          'Ouvrez http://redberry.local, choisissez l’un des 5 moteurs (PaperMC, Purpur, Leaf, Fabric ou Vanilla), acceptez le CLUF (EULA) et connectez-vous depuis Minecraft.',
      },
    ],
    quickstartCta: 'Lire le guide complet pas à pas',
    hardwareHeading: 'Ce dont vous avez besoin : liste du matériel',
    hardwareSubtitle:
      'Pour un fonctionnement fiable 24h/24 sans corruption de monde, nous recommandons ces cinq composants. Consultez notre page matériel dédiée pour les comparatifs Pi 4 vs Pi 5.',
    hardwareCta: 'Voir la liste complète du matériel et les recommandations',
  },
  hardware: {
    badge: 'Matériel recommandé · Raspberry Pi 4 & 5',
    heading: 'Liste du matériel pour votre serveur Minecraft',
    lead: 'RedBerry fonctionne sur tout Raspberry Pi 4 ou Raspberry Pi 5 64 bits. Associer votre carte à une alimentation fiable, un refroidissement actif et une carte microSD A2 rapide garantit un serveur fluide et stable 24h/24.',
    checklistHeading: 'Les 5 composants essentiels',
    disclosureStrong: 'Note de transparence :',
    disclosureBeforeStar: ' Les liens marqués d’un ',
    disclosureAfterStar:
      ' sont des liens affiliés vers du matériel recommandé, sans aucun coût supplémentaire pour vous. RedBerry reste toujours 100 % gratuit et open source.',
    comparisonHeading: 'Quel Raspberry Pi convient à votre groupe de joueurs ?',
    comparisonSubtitleBefore:
      'Ordres de grandeur typiques pour les versions récentes de Minecraft (1.21+) sous PaperMC, Purpur ou Leaf avec une distance d’affichage équilibrée (',
    comparisonSubtitleBetween: ' à ',
    comparisonSubtitleAfter: ').',
    tableCaption: 'Comparatif de performances des modèles Raspberry Pi pris en charge par RedBerry',
    tableHeaders: {
      model: 'Modèle',
      players: 'Joueurs recommandés',
      instances: 'Instances simultanées',
      power: 'Consommation typique',
      summary: 'Résumé',
    },
    comparisonRows: [
      {
        model: 'Raspberry Pi 4 (4 Go)',
        players: '4–8 joueurs',
        instances: '1 instance (jusqu’à ~2,8 Go RAM)',
        power: '~4–6 W',
        summary: 'Excellent point d’entrée pour un petit groupe d’amis',
      },
      {
        model: 'Raspberry Pi 4 (8 Go)',
        players: '6–12 joueurs',
        instances: '1–2 instances',
        power: '~5–7 W',
        summary: 'Marge supplémentaire pour les sauvegardes et un second monde',
      },
      {
        model: 'Raspberry Pi 5 (4 Go)',
        players: '6–12 joueurs',
        instances: '1 instance (jusqu’à ~2,8 Go RAM)',
        power: '~5–9 W',
        summary: 'Génération de chunks et sauvegardes nettement plus rapides',
      },
      {
        model: 'Raspberry Pi 5 (8 Go)',
        players: '10–20+ joueurs',
        instances: '2–3 instances simultanées',
        power: '~6–10 W',
        summary: 'Meilleur choix global pour une fluidité optimale',
      },
    ],
    ctaDownload: 'Télécharger l’image RedBerry',
    ctaGuide: 'Passer au guide d’installation',
    items: [
      {
        id: 'raspberry-pi',
        title: 'Raspberry Pi 5 (8 Go) ou Pi 4 (4–8 Go)',
        category: 'Matériel recommandé',
        badge: 'Carte mère',
        summary:
          'Un Raspberry Pi 5 avec 8 Go de RAM offre les meilleures performances pour la génération de chunks et permet de faire tourner plusieurs instances Minecraft en parallèle. Un Raspberry Pi 4 (4 Go ou 8 Go) convient très bien aux petits groupes.',
        specs: [
          '4 Go de RAM : idéal pour 1 serveur avec 4 à 8 joueurs',
          '8 Go de RAM : idéal pour 8 à 20+ joueurs ou le multi-instance',
          'Processeur ARMv8 64 bits (Raspberry Pi 4 & Pi 5 officiellement pris en charge)',
        ],
        affiliateLabel: 'Voir le Raspberry Pi 5 (8 Go) *',
      },
      {
        id: 'microsd',
        title: 'Carte microSD (32 Go+ classe A2)',
        category: 'Matériel recommandé',
        badge: 'Stockage',
        summary:
          'Minecraft écrit en continu des chunks et des sauvegardes. Une carte rapide certifiée A2 (comme SanDisk Extreme ou Samsung PRO Plus) évite les ralentissements lors des sauvegardes et dure bien plus longtemps.',
        specs: [
          'Au moins 32 Go (64 Go recommandés si vous conservez des sauvegardes régulières)',
          'Classe de performance applicative A2 & UHS-I U3 / V30',
          'Endurance fiable de grande marque pour protéger vos mondes',
        ],
        affiliateLabel: 'Voir SanDisk Extreme 64 Go A2 *',
      },
      {
        id: 'power-supply',
        title: 'Alimentation USB-C officielle (27 W Pi 5 / 15 W Pi 4)',
        category: 'Matériel recommandé',
        badge: 'Alimentation',
        summary:
          'Les chargeurs de téléphone subissent souvent des chutes de tension sous forte charge. Une alimentation officielle Raspberry Pi protège votre serveur contre les redémarrages intempestifs et les mondes corrompus.',
        specs: [
          'Raspberry Pi 5 : alimentation officielle USB-C PD 27 W (5 V / 5 A)',
          'Raspberry Pi 4 : alimentation officielle USB-C 15 W (5,1 V / 3 A)',
          'Conçue pour un fonctionnement continu et stable 24h/24',
        ],
        affiliateLabel: 'Voir le kit de démarrage Pi 5 (alim & ventilo inclus) *',
      },
      {
        id: 'cooling',
        title: 'Refroidissement actif & boîtier (Active Cooler)',
        category: 'Matériel recommandé',
        badge: 'Refroidissement',
        summary:
          'La génération de nouveaux chunks sollicite fortement le processeur. Un refroidissement actif évite le bridage thermique et maintient votre serveur à 20 TPS constants.',
        specs: [
          'Pi 5 : Raspberry Pi Active Cooler officiel ou boîtier ventilé',
          'Pi 4 : boîtier dissipateur en aluminium ou boîtier avec ventilateur',
          'RedBerry affiche la température CPU en temps réel dans le tableau de bord',
        ],
        affiliateLabel: 'Voir le kit Pi 5 4 Go (boîtier & ventilo inclus) *',
      },
      {
        id: 'ethernet',
        title: 'Câble Ethernet Gigabit (Cat 6)',
        category: 'Matériel recommandé',
        badge: 'Réseau',
        summary:
          'Un branchement direct sur votre box ou routeur garantit la latence la plus basse, zéro perte de paquets et un accès immédiat sur http://redberry.local sans configuration Wi-Fi.',
        specs: [
          'Câble patch Cat 6 ou Cat 6a (1 à 3 mètres selon l’emplacement du routeur)',
          'Plug & Play : DHCP + mDNS fonctionnent automatiquement dès le premier démarrage',
          'Latence bien plus stable que le Wi-Fi pour tous les joueurs connectés',
        ],
        affiliateLabel: 'Lire les conseils réseau',
      },
    ],
  },
  guide: {
    badge: 'Durée estimée : ~5–10 minutes · Aucune expérience Linux requise',
    heading: 'Guide d’installation pas à pas',
    lead: 'Six étapes simples pour passer d’une carte microSD vierge à un serveur Minecraft opérationnel sur votre Raspberry Pi 4 ou Raspberry Pi 5.',
    stepsHeading: 'Installation en 6 étapes',
    step1: {
      titleBeforeCode: 'Téléchargez l’image RedBerry (',
      titleAfterCode: ')',
      bodyBeforeLink: `Téléchargez la dernière image RedBerry ${SITE.imageFilename} depuis notre `,
      bodyLinkText: 'page de téléchargement',
      bodyAfterLink: ' ou directement sur GitHub Releases.',
      calloutTitle: 'Astuce : ne décompressez pas l’archive',
      calloutBodyBeforeStrong: 'Vous n’avez ',
      calloutStrong: 'pas',
      calloutBodyAfterStrong:
        ' besoin de décompresser le fichier .img.xz au préalable. Raspberry Pi Imager lit directement les images compressées .img.xz.',
      btnDownload: 'Aller à la page de téléchargement',
      btnImager: 'Télécharger Raspberry Pi Imager',
    },
    step2: {
      title: 'Flashez votre carte microSD avec Raspberry Pi Imager',
      introBeforeStrong:
        'Insérez votre carte microSD (32 Go ou plus) dans votre ordinateur et lancez l’outil officiel ',
      introStrong: 'Raspberry Pi Imager',
      introAfterStrong: '. Sélectionnez votre système d’exploitation ci-dessous :',
      tabs: {
        windows: 'Windows',
        macos: 'macOS',
        linux: 'Linux',
      },
      windowsSteps: [
        'Exécutez le programme d’installation .exe de Raspberry Pi Imager téléchargé puis ouvrez l’application.',
        'Sous Appareil Raspberry Pi, choisissez Raspberry Pi 5 ou Raspberry Pi 4.',
        'Cliquez sur Choisir l’OS, faites défiler tout en bas et sélectionnez Utiliser une image personnalisée.',
        `Sélectionnez le fichier ${SITE.imageFilename} dans votre dossier Téléchargements.`,
        'Cliquez sur Choisir le stockage et sélectionnez votre carte microSD (toutes les données existantes seront effacées).',
        'Cliquez sur Suivant. Lorsqu’on vous propose la personnalisation de l’OS, choisissez Non — RedBerry est déjà préconfiguré.',
        'Patientez jusqu’à la fin de l’écriture et de la vérification, puis éjectez la carte en toute sécurité.',
      ],
      macosSteps: [
        'Ouvrez le fichier .dmg de Raspberry Pi Imager, glissez l’application dans Applications et lancez-la.',
        'Sélectionnez votre modèle de Raspberry Pi (Pi 5 ou Pi 4).',
        `Cliquez sur Choisir l’OS → faites défiler tout en bas → Utiliser une image personnalisée, puis choisissez ${SITE.imageFilename}.`,
        'Cliquez sur Choisir le stockage et sélectionnez votre carte microSD.',
        'Cliquez sur Suivant et choisissez Non pour la personnalisation de l’OS (aucune configuration SSH manuelle requise).',
        'Saisissez votre mot de passe administrateur macOS si demandé pour autoriser l’écriture sur le disque.',
        'Une fois l’écriture terminée, macOS démonte automatiquement la carte pour que vous puissiez la retirer.',
      ],
      linuxSteps: [
        'Installez Raspberry Pi Imager via votre gestionnaire de paquets (par exemple sudo apt install rpi-imager ou Flatpak) puis lancez rpi-imager.',
        'Sélectionnez votre modèle de Raspberry Pi (Pi 5 ou Pi 4).',
        `Sélectionnez Choisir l’OS → Utiliser une image personnalisée → ${SITE.imageFilename}.`,
        'Sélectionnez votre carte microSD sous Choisir le stockage.',
        'Cliquez sur Suivant et choisissez Non pour la personnalisation — RedBerry configure automatiquement le réseau, mDNS et les services.',
        'Attendez la fin de la vérification puis retirez la carte microSD.',
      ],
      calloutTitle: 'Aucun SSH manuel requis',
      calloutBody:
        'Vous n’avez pas besoin d’activer SSH ni de créer un utilisateur Linux dans Raspberry Pi Imager. RedBerry démarre directement comme une appliance serveur autonome avec son tableau de bord web prêt à l’emploi.',
    },
    step3: {
      title: 'Insérez la carte SD, branchez les câbles et patientez 1–2 minutes',
      items: [
        'Insérez la carte microSD flashée dans votre Raspberry Pi.',
        'Reliez votre Raspberry Pi à votre box ou switch réseau à l’aide d’un câble Ethernet.',
        'Branchez l’alimentation USB-C officielle en dernier. Le Pi démarre automatiquement.',
        'Patientez environ 1 à 2 minutes lors du premier démarrage : RedBerry étend automatiquement le système de fichiers à toute la capacité de votre microSD et démarre le service.',
      ],
    },
    step4: {
      titleBeforeCode: 'Ouvrez ',
      titleAfterCode: ' dans votre navigateur',
      intro:
        'Depuis n’importe quel ordinateur, smartphone ou tablette connecté au même réseau local, ouvrez votre navigateur et rendez-vous sur :',
      codeHeader: 'Adresse web sur le réseau local',
      noPasswordBeforeStrong:
        'Pour une mise en route sans friction, RedBerry démarre sur votre réseau local ',
      noPasswordStrong: 'sans demander de mot de passe',
      noPasswordAfterStrong:
        '. Vous arrivez directement sur le tableau de bord d’administration bilingue (EN/DE).',
      calloutTitleBeforeCode: 'Si ',
      calloutTitleAfterCode: ' ne charge pas',
      calloutBodyBeforeCode1:
        'Ouvrez l’interface d’administration de votre box ou routeur, repérez l’appareil nommé ',
      calloutBodyBetween:
        ' dans la liste des appareils connectés, puis saisissez son adresse IP dans votre navigateur — par exemple ',
      calloutBodyAfterCode2: '.',
    },
    step5: {
      title: 'Créez votre première instance Minecraft, démarrez et rejoignez',
      items: [
        'Dans le tableau de bord RedBerry, cliquez sur Create New Instance (Créer une instance).',
        'Donnez un nom à votre serveur (ex. : Monde Survie) et choisissez votre moteur : PaperMC, Purpur, Leaf, Fabric ou Vanilla.',
        'Choisissez votre version de Minecraft et la RAM allouée — RedBerry sélectionne automatiquement Java 21 ou Java 25 et RAM Guard suggère une limite sûre.',
        'Cochez la case pour accepter le CLUF (EULA) Minecraft de Mojang puis cliquez sur Create.',
        'Cliquez sur Start — RedBerry télécharge le fichier JAR du serveur et génère votre monde (le premier démarrage prend 1 à 3 minutes).',
        'Lancez Minecraft Java Edition → Multijoueur → Nouveau serveur et saisissez redberry.local:25565 (ou IP-DE-VOTRE-PI:25565) comme adresse du serveur.',
      ],
    },
    step6: {
      title: 'Facultatif : activer un mot de passe & mises à jour OTA en 1 clic',
      intro:
        'Une fois votre monde lancé, vous pouvez gérer la sécurité et les mises à jour directement depuis le navigateur :',
      authStrong: 'Activer la connexion administrateur :',
      authBody:
        ' Rendez-vous dans System → Security pour définir un identifiant et un mot de passe (hachés avec Argon2id) afin de restreindre l’accès au tableau de bord sur votre réseau.',
      otaStrong: 'Mises à jour OTA en 1 clic :',
      otaBody:
        ' Dans System → Updates, RedBerry vérifie les nouvelles versions et effectue la mise à jour automatiquement en un clic. Vos mondes, sauvegardes et configurations résident strictement dans /var/lib/redberry, séparés de l’application dans /opt/redberry — avec retour arrière automatique en cas d’échec du contrôle de santé.',
    },
    faqHeading: 'Foire aux questions (FAQ)',
    faqSubtitle:
      'Réponses sur les mises à jour, le réseau, le multi-instance et le jeu avec vos amis.',
    faqs: [
      {
        question: 'Mes mondes Minecraft sont-ils vraiment conservés lors d’une mise à jour en 1 clic ?',
        answer:
          'Oui. RedBerry sépare strictement les binaires de l’application (/opt/redberry) des données utilisateur (/var/lib/redberry). Lors d’une mise à jour OTA, les serveurs actifs sont sauvegardés proprement, le binaire est remplacé de manière atomique et un contrôle de santé vérifie la nouvelle version. En cas de problème, RedBerry revient automatiquement à la version précédente.',
      },
      {
        question: 'Comment trouver l’adresse IP de mon Pi si redberry.local ne répond pas ?',
        answer:
          'Certains routeurs ou configurations réseau ne relaient pas automatiquement les requêtes mDNS (.local). Ouvrez l’interface de votre routeur (souvent 192.168.1.1 ou 192.168.0.1) et cherchez le nom d’hôte redberry dans la liste des clients DHCP. Vous pouvez utiliser cette adresse IPv4 directement dans votre navigateur et dans Minecraft.',
      },
      {
        question: 'Puis-je exécuter plusieurs serveurs Minecraft en même temps ?',
        answer:
          'Oui ! Chaque instance tourne sur son propre port (par exemple 25565, 25566, 25567) et peut utiliser un moteur différent (PaperMC, Purpur, Leaf, Fabric ou Vanilla). Avant de démarrer une instance, le RAM Guard intégré vérifie la mémoire disponible plus une réserve système pour éviter toute saturation de la RAM.',
      },
      {
        question: 'Comment mes amis à l’extérieur peuvent-ils rejoindre mon serveur ?',
        answer:
          'Par défaut, RedBerry est accessible uniquement sur votre réseau local. Pour permettre à vos amis de se connecter par Internet, vous pouvez rediriger le port TCP 25565 de votre routeur vers l’adresse IP de votre Raspberry Pi ou — encore plus sûr — utiliser un tunnel VPN comme WireGuard. N’exposez jamais le port 80 du panneau d’administration directement sur Internet.',
      },
      {
        question: 'Puis-je utiliser RedBerry en Wi-Fi plutôt qu’en Ethernet ?',
        answer:
          'Nous recommandons vivement l’Ethernet pour obtenir le meilleur ping et zéro perte de paquets. Si vous préférez tout de même le Wi-Fi, vous pouvez renseigner uniquement vos identifiants Wi-Fi dans le menu de personnalisation de l’OS de Raspberry Pi Imager avant de flasher la carte.',
      },
    ],
  },
  download: {
    badgePrefix: 'Dernière version · ',
    heading: 'Télécharger RedBerry',
    lead: 'Image carte SD 64 bits prête à flasher pour Raspberry Pi 4 et Raspberry Pi 5. Hébergée directement sur GitHub Releases — gratuite, sans publicité et open source.',
    cardBadge: 'Téléchargement recommandé · ARM64',
    cardDescription:
      'Inclut Raspberry Pi OS Lite (64 bits), les runtimes Java 21 & 25 automatiques, mDNS (redberry.local), le backend Go léger de RedBerry et le tableau de bord web bilingue EN/DE conforme WCAG 2.2 AA.',
    meta: {
      versionLabel: 'Version :',
      archLabel: 'Architecture :',
      archValue: 'ARM64 64 bits (Pi 4 & Pi 5)',
      formatLabel: 'Format :',
      formatAfterCode: ' (à flasher directement avec Raspberry Pi Imager)',
      licenseLabel: 'Licence :',
      licenseValue: 'MIT (Open Source)',
    },
    btnDownloadPrefix: 'Télécharger ',
    btnDownloadSuffix: ' sur GitHub Releases',
    btnGuide: 'Lire le guide d’installation',
    otaCalloutTitle: 'Vous utilisez déjà RedBerry ?',
    otaCalloutBeforeStrong: 'Vous n’avez ',
    otaCalloutStrong: 'pas',
    otaCalloutAfterStrong:
      ' besoin de reflasher votre carte SD ! Ouvrez simplement http://redberry.local et mettez à jour dans System → Updates grâce au module OTA en 1 clic. Tous vos mondes dans /var/lib/redberry sont préservés.',
    shaHeading: 'Vérifier l’intégrité (somme de contrôle SHA256)',
    shaIntroBeforeCode: 'Chaque publication GitHub inclut un fichier ',
    shaIntroAfterCode:
      ' afin que vous puissiez vérifier que votre téléchargement est complet et intact avant de le flasher :',
    shaWindows: 'Windows (PowerShell)',
    shaMacos: 'macOS (Terminal)',
    shaLinux: 'Linux (Terminal)',
    changelogHeading: 'Journal des modifications & mises à jour OTA',
    changelogBadgeSuffix: ' · Dernière version',
    changelogItems: [
      '5 moteurs de serveur Minecraft pris en charge directement dans l’interface : PaperMC, Purpur, Leaf, Fabric et Vanilla.',
      'Sélection automatique du runtime Java 21 ou Java 25 adaptée à votre version de Minecraft.',
      'Panneau d’administration bilingue anglais & allemand (EN/DE) conforme WCAG 2.2 AA avec modes clair et sombre.',
      'Backend Go léger (~20 Mo de RAM) avec SQLite, télémétrie en direct (CPU, RAM, température), console WebSocket et RAM Guard.',
      'Éditeur complet de server.properties, gestion whitelist/ops/bans, sauvegardes planifiées et authentification Argon2id optionnelle.',
      'Mises à jour OTA en 1 clic sans perte de données avec vérification SHA256 et retour arrière automatique.',
    ],
    btnAllReleases: 'Voir toutes les notes de version sur GitHub',
  },
};
