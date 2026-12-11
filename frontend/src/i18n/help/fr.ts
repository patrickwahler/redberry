import type { HelpContent } from './types';

export const helpFr: HelpContent = {
  articles: {
    gamemode: {
      title: 'Passer de Survie à Créatif (et inversement)',
      summary:
        'Dans Minecraft, modifier « gamemode » dans les Paramètres serveur n’affecte par défaut que les nouveaux joueurs. Ceux qui ont déjà rejoint conservent leur mode enregistré.',
      bullets: [
        'Immédiatement en cours de partie (sans redémarrage) : dans l’onglet « Console & Statut », exécutez « gamemode creative <Joueur> » (ou « gamemode creative @a » pour tous les joueurs en ligne).',
        'Permanent pour tous à la connexion : dans « Paramètres serveur », réglez « gamemode » sur « creative » ET activez « force-gamemode », puis enregistrez et redémarrez.',
        'Changer directement dans le chat : ajoutez-vous dans « Joueurs & Listes → Opérateurs (ops) » afin d’utiliser « /gamemode creative » ou « /gamemode survival » en jeu.',
      ],
    },
    'whitelist-ops': {
      title: 'Gérer la Liste blanche (Whitelist), les Opérateurs (OP) et les Bans',
      summary:
        'Les nouvelles instances RedBerry démarrent avec la liste blanche désactivée pour que vos amis sur le réseau local puissent rejoindre aussitôt.',
      bullets: [
        'Activer/désactiver la liste blanche en direct : dans « Joueurs & Listes → Liste blanche », cochez « Activer la liste blanche » en haut. Si le serveur tourne, l’effet est immédiat.',
        'Opérateurs (OP) : le niveau 4 donne tous les droits admin (y compris /stop et /op). Le niveau 2 suffit pour /gamemode, /tp et /give.',
        'Joueurs et IP bannis : enregistrés dans banned-players.json et banned-ips.json. Vous pouvez aussi exécuter « ban <Joueur> » ou « pardon <Joueur> » dans la console.',
      ],
    },
    'seed-reset': {
      title: 'Changer la graine (Seed) ou générer un nouveau monde',
      summary:
        'Minecraft ne lit la graine (level-seed) que lors de la toute première création d’un dossier de monde.',
      bullets: [
        'Pour appliquer une nouvelle graine ou repartir proprement : indiquez votre « level-seed » dans « Paramètres serveur » et changez « level-name » de « world » vers par ex. « world2 ».',
        'Enregistrez et redémarrez le serveur — Minecraft générera aussitôt un nouveau monde propre dans ce dossier.',
        'Votre ancien dossier de monde reste intact sur le disque afin de pouvoir y revenir à tout moment.',
      ],
    },
    'engines-bedrock': {
      title: 'Quel moteur serveur choisir sur Raspberry Pi ? (incl. Bedrock / GeyserMC)',
      summary:
        'Sur Raspberry Pi, la faible consommation RAM et l’efficacité monocœur priment — Paper, Purpur, Leaf et Fabric sont les meilleurs choix.',
      bullets: [
        'PaperMC, Purpur & Leaf : le meilleur choix pour presque tous les serveurs Raspberry Pi. Peu gourmands en RAM/CPU, 100 % compatibles avec les clients Vanilla et support complet des plugins.',
        'Fabric : idéal pour des mods serveur légers dédiés aux performances (comme Lithium ou FerriteCore). Les gros modpacks Forge/NeoForge dépassent généralement la RAM d’un Raspberry Pi.',
        'Joueurs Bedrock (console, mobile, tablette) : utilisez un serveur Paper ou Purpur et installez le plugin GeyserMC (avec Floodgate) pour réunir Bedrock et Java.',
        'Pourquoi pas Folia sur Raspberry Pi ? Folia n’est utile que sur des machines à 16+ cœurs CPU et casse la compatibilité avec la plupart des plugins.',
      ],
    },
    performance: {
      title: 'Optimiser les performances et la charge CPU sur Raspberry Pi',
      summary:
        'Une charge CPU élevée lors de l’exploration de nouveaux chunks est normale sur Raspberry Pi — quelques réglages rendent le serveur bien plus fluide et frais.',
      bullets: [
        'Préférez PaperMC à Vanilla : PaperMC fonctionne avec les clients Minecraft standard tout en divisant par 2 à 3 la charge CPU sur Raspberry Pi.',
        'Distance d’affichage et de simulation : « view-distance = 8 » et « simulation-distance = 6 » réduisent d’environ 60 % les chunks actifs sans gêne visuelle.',
        'Préservez votre carte microSD : « sync-chunk-writes = false » évite les micro-blocages d’E/S lors des sauvegardes du monde.',
        'Surveillez la température CPU : au-delà de 80 °C le Raspberry Pi bride sa fréquence — un refroidissement actif le maintient généralement sous 55 °C.',
      ],
    },
    'multi-instance': {
      title: 'Plusieurs instances simultanées & RAM-Guard',
      summary:
        'Vous pouvez créer plusieurs mondes Minecraft et en faire tourner plusieurs en même temps sur des ports différents.',
      bullets: [
        'Ports automatiques : RedBerry attribue automatiquement des ports libres (25565, 25566, 25567 …). Les joueurs se connectent via « redberry.local:25566 » ou « <IP-Pi>:25566 ».',
        'RAM-Guard : avant de démarrer une instance, RedBerry vérifie la mémoire disponible plus un tampon de sécurité pour Linux (512 Mo par défaut, réglable dans les Paramètres).',
        'Si la mémoire est insuffisante, une fenêtre vous permet d’arrêter directement une autre instance active.',
      ],
    },
    network: {
      title: 'Se connecter avec des amis (LAN & Internet)',
      summary:
        'Sur votre réseau local, « redberry.local:25565 » ou l’IP locale de votre Pi fonctionne immédiatement.',
      bullets: [
        'Jouer par Internet : configurez une redirection de port (TCP) dans votre routeur uniquement pour votre port Minecraft (ex. 25565 → IP du Raspberry Pi).',
        'Règle de sécurité : n’exposez jamais directement sur Internet le port 80 du panneau d’administration RedBerry !',
        'Activez la protection par mot de passe dans « Paramètres & Mises à jour » si des appareils non fiables partagent votre réseau.',
      ],
    },
    'java-backups': {
      title: 'Versions Java (21 & 25) & Sauvegardes du monde',
      summary:
        'RedBerry gère automatiquement la bonne version de Java et intègre des sauvegardes par instance.',
      bullets: [
        'Java 25 automatique : Minecraft 26.x requiert Java 25 tandis que 1.21.x tourne sur Java 21. Si Java 25 manque sur le Pi, RedBerry télécharge automatiquement Eclipse Temurin 25 (ARM64) au premier démarrage.',
        'Sauvegardes : utilisez l’onglet « Sauvegardes » pour créer à tout moment une archive .tar.gz compressée de votre monde et de vos configurations.',
        'Restauration : arrêtez l’instance avant de restaurer une sauvegarde afin de préserver l’intégrité des fichiers.',
      ],
    },
    'ota-auth': {
      title: 'Mises à jour en 1 clic (OTA) & Mot de passe oublié',
      summary:
        'Inutile de reflasher votre carte SD pour mettre à jour RedBerry — les binaires et vos données sont strictement séparés.',
      bullets: [
        'Mises à jour sûres : les binaires RedBerry résident dans /opt/redberry, tandis que tous les mondes, réglages et sauvegardes sont dans /var/lib/redberry et ne sont jamais écrasés.',
        'Rollback automatique : si une nouvelle version échoue au redémarrage, le watchdog restaure automatiquement l’ancienne version.',
        'Mot de passe admin oublié ? Connectez-vous en SSH sur le Pi et lancez « sudo -u redberry /opt/redberry/redberry --data-dir /var/lib/redberry --reset-auth ».',
      ],
    },
  },
  commands: {
    'gamemode-creative': 'Passe immédiatement un joueur en mode Créatif',
    'gamemode-survival': 'Passe tous les joueurs en ligne en mode Survie',
    op: 'Accorde les droits d’opérateur (admin) à un joueur',
    'whitelist-toggle': 'Active ou désactive la liste blanche en direct',
    'whitelist-add': 'Ajoute un joueur à la liste blanche en direct',
    'time-day': 'Règle l’heure du monde sur le matin / jour',
    'weather-clear': 'Arrête immédiatement la pluie ou les orages',
    difficulty: 'Modifie la difficulté pendant que le serveur tourne',
    'save-all': 'Sauvegarde immédiatement le monde sur le disque',
  },
};
