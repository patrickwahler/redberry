import { SITE } from '../data/site';
import type { Translations } from './types';

export const en: Translations = {
  meta: {
    tagline: 'Open-Source Raspberry Pi Minecraft Server Software',
    keywords:
      'Minecraft server Raspberry Pi, Raspberry Pi 5 Minecraft server, Raspberry Pi 4 Minecraft server, PaperMC Purpur Leaf Fabric Vanilla Raspberry Pi, Java 21 Java 25 ARM64, self-hosted Minecraft panel, Raspberry Pi OS image img.xz, RedBerry Minecraft',
    pages: {
      home: {
        title: 'Home',
        description:
          'RedBerry turns your Raspberry Pi 4 or 5 into a lightweight, open-source Minecraft server with 5 engines (PaperMC, Purpur, Leaf, Fabric, Vanilla) and auto Java 21 & 25 — flash, boot, and play.',
      },
      guide: {
        title: 'Step-by-Step Setup Guide',
        description:
          'Beginner-friendly RedBerry setup guide: flash your SD card with Raspberry Pi Imager, open redberry.local, launch your first Minecraft server, and use 1-click OTA updates.',
      },
      hardware: {
        title: 'Hardware Checklist',
        description:
          'Recommended hardware for running a RedBerry Raspberry Pi Minecraft server: Raspberry Pi 4/5, A2 microSD card, official power supply, active cooling, and Gigabit Ethernet.',
      },
      download: {
        title: 'Download',
        description: `Download the official RedBerry Raspberry Pi image (${SITE.imageFilename}) from GitHub Releases — including SHA256 verification and changelog.`,
      },
    },
  },
  a11y: {
    skipToMain: 'Skip to main content',
    homeAriaLabel: 'RedBerry Home',
    primaryNav: 'Primary navigation',
    languageSwitcher: 'Language selection',
    themeSwitchToDark: 'Switch to dark theme',
    themeSwitchToLight: 'Switch to light theme',
    themeLabelDark: 'Dark',
    themeLabelLight: 'Light',
    menuButton: 'Menu',
    copyButton: 'Copy',
    copiedButton: 'Copied',
    copySuccess: 'Command copied to clipboard.',
    copyError: 'Copy failed. Please select and copy the text manually.',
    heroStatsLabel: 'Key highlights',
    previewLabel: 'Sample view of the RedBerry Dashboard',
    osTabsLabel: 'Operating system for Raspberry Pi Imager',
  },
  nav: {
    home: 'Home',
    guide: 'Setup Guide',
    hardware: 'Hardware',
    download: 'Download',
    github: 'GitHub',
  },
  footer: {
    brandHeading: `${SITE.name} — Open-Source Minecraft OS`,
    brandSummaryBeforeLicense:
      'Free, lightweight Minecraft server software for Raspberry Pi 4 & 5. Released under the ',
    licenseName: 'MIT License',
    brandSummaryAfterLicense: '.',
    docsHeading: 'Documentation',
    docLinks: {
      home: 'Home',
      guide: 'Step-by-Step Setup Guide',
      hardware: 'Hardware Checklist',
      download: 'Download Image',
    },
    communityHeading: 'Open Source & Community',
    communityLinks: {
      github: 'GitHub Repository',
      contributing: 'Contributing Guide',
      releases: 'Releases & Changelog',
      sponsors: 'Sponsor the Project',
    },
    bottomLeft: 'RedBerry is 100% Open Source (MIT License) — no subscriptions, no paywalls.',
    bottomRight:
      'Minecraft is a trademark of Mojang AB. Not officially affiliated with Mojang or Raspberry Pi.',
  },
  sponsor: {
    badge: '100% Open Source · MIT License',
    heading: 'Free for everyone — built in the open',
    description:
      'RedBerry is completely open source, ad-free, and has no paywalls. If RedBerry saves you time or powers your community, you can support the project with a GitHub star, a pull request, or an optional donation toward test hardware and hosting.',
    contributeGithub: 'Contribute on GitHub',
    githubSponsors: 'GitHub Sponsors',
    supportKofi: 'Support on Ko-fi',
    creatorSite: 'bitekenny.com',
  },
  home: {
    heroBadge: `Open Source · MIT License · Raspberry Pi 4 & 5 · ${SITE.version}`,
    heroTitle: 'Turn your Raspberry Pi into a Minecraft server — ready in 5 minutes.',
    heroLeadBeforeCode:
      'RedBerry is a lightweight, completely free operating system image for your Raspberry Pi. Flash your SD card, plug it in, and manage PaperMC, Purpur, Leaf, Fabric, or Vanilla worlds right from your browser at ',
    heroLeadAfterCode: '.',
    ctaDownload: `Download Image (${SITE.version})`,
    ctaGuide: 'Step-by-Step Setup Guide',
    stats: [
      { value: '~20 MB', label: 'RAM used by Go backend' },
      { value: '5 Engines', label: 'Paper, Purpur, Leaf, Fabric, Vanilla' },
      { value: 'Java 21 & 25', label: 'Auto runtime selection' },
      { value: 'EN / DE UI', label: 'Bilingual WCAG 2.2 AA panel' },
    ],
    preview: {
      cpuLabel: 'CPU Load',
      ramLabel: 'Free RAM',
      tempLabel: 'Temperature',
      instance1Name: 'Family Survival',
      instance1Meta: 'PaperMC 1.21.4 · Port 25565 · 3.0 GB RAM',
      instance1Status: 'Online · 5/12',
      instance2Name: 'Modded Fabric Lab',
      instance2Meta: 'Fabric 1.21.4 · Port 25566 · 2.0 GB RAM',
      instance2Status: 'Stopped',
    },
    featuresHeading: 'Engineered for maximum performance on Raspberry Pi',
    featuresSubtitle:
      'No bloated web stack, no Docker overhead, and no terminal required: RedBerry gets the most out of your Pi hardware.',
    features: [
      {
        num: '01',
        title: 'Plug & Play',
        codeBadge: '.img.xz',
        description:
          'Ready-to-flash 64-bit Raspberry Pi image. Write it with Raspberry Pi Imager — automatic Java 21 & 25, mDNS (redberry.local), and the server daemon work right out of the box.',
      },
      {
        num: '02',
        title: '~20 MB RAM Go Backend',
        description:
          'The single static Go binary uses minimal memory and almost zero idle CPU, leaving as much RAM as possible for your Minecraft worlds.',
      },
      {
        num: '03',
        title: 'Multi-Instance & RAM Guard',
        description:
          'Run multiple Minecraft servers side by side on separate ports. The built-in RAM Guard prevents memory overcommit so your Pi stays rock-solid.',
      },
      {
        num: '04',
        title: '5 Server Engines & Auto Java 21/25',
        description:
          'Install PaperMC, Purpur, Leaf, Fabric, or official Vanilla directly in the browser. RedBerry automatically selects Java 21 or Java 25 to match your Minecraft version.',
      },
      {
        num: '05',
        title: '1-Click OTA Updates',
        description:
          'Update RedBerry right from the web UI. Application binaries (/opt/redberry) and worlds (/var/lib/redberry) are strictly separated, with SHA256 verification and automatic rollback.',
      },
      {
        num: '06',
        title: 'Bilingual EN/DE & WCAG 2.2 AA',
        description:
          'The web admin panel ships in English and German with high-contrast Light & Dark modes, full keyboard navigation, and a responsive layout on desktop and mobile.',
      },
    ],
    quickstartHeading: 'From blank SD card to playing in 3 steps',
    quickstartSubtitle: 'No Linux experience needed and not a single terminal command to type.',
    quickstartSteps: [
      {
        num: '1',
        title: 'Flash the image',
        description: `Download ${SITE.imageFilename} and flash it onto your microSD card using the official Raspberry Pi Imager.`,
      },
      {
        num: '2',
        title: 'Plug in & boot',
        description:
          'Insert the microSD card, connect Ethernet and USB-C power, and wait 1–2 minutes for the first boot to complete.',
      },
      {
        num: '3',
        title: 'Create & play',
        description:
          'Open http://redberry.local, pick one of 5 engines (PaperMC, Purpur, Leaf, Fabric, or Vanilla), accept the EULA, and join from Minecraft.',
      },
    ],
    quickstartCta: 'Read the Full Step-by-Step Guide',
    hardwareHeading: 'What you need: Hardware Checklist',
    hardwareSubtitle:
      'For reliable 24/7 operation without world corruption, we recommend these five components. See our dedicated hardware page for sizing guidance and Pi 4 vs. Pi 5 comparisons.',
    hardwareCta: 'View Full Hardware Checklist & Recommendations',
  },
  hardware: {
    badge: 'Recommended Hardware · Raspberry Pi 4 & 5',
    heading: 'Hardware Checklist for Your Minecraft Server',
    lead: 'RedBerry runs on any 64-bit Raspberry Pi 4 or Raspberry Pi 5. Pairing your board with a reliable power supply, active cooling, and a fast A2 microSD card keeps your server fast and stable 24/7.',
    checklistHeading: 'The 5 Essential Components',
    disclosureStrong: 'Transparency note:',
    disclosureBeforeStar: ' Links marked with ',
    disclosureAfterStar:
      ' are recommended hardware affiliate links at no extra cost to you. RedBerry itself is always 100% free and open source.',
    comparisonHeading: 'Which Raspberry Pi fits your player group?',
    comparisonSubtitleBefore:
      'Typical sizing guidelines for modern Minecraft versions (1.21+) running PaperMC, Purpur, or Leaf with a balanced view distance (',
    comparisonSubtitleBetween: ' to ',
    comparisonSubtitleAfter: ').',
    tableCaption: 'Performance comparison of supported Raspberry Pi models for RedBerry',
    tableHeaders: {
      model: 'Model',
      players: 'Recommended Players',
      instances: 'Concurrent Instances',
      power: 'Typical Power Draw',
      summary: 'Summary',
    },
    comparisonRows: [
      {
        model: 'Raspberry Pi 4 (4 GB)',
        players: '4–8 players',
        instances: '1 instance (up to ~2.8 GB RAM)',
        power: '~4–6 W',
        summary: 'Great entry point for small friend groups',
      },
      {
        model: 'Raspberry Pi 4 (8 GB)',
        players: '6–12 players',
        instances: '1–2 instances',
        power: '~5–7 W',
        summary: 'Extra headroom for backups and a second world',
      },
      {
        model: 'Raspberry Pi 5 (4 GB)',
        players: '6–12 players',
        instances: '1 instance (up to ~2.8 GB RAM)',
        power: '~5–9 W',
        summary: 'Much faster chunk generation and world saves',
      },
      {
        model: 'Raspberry Pi 5 (8 GB)',
        players: '10–20+ players',
        instances: '2–3 concurrent instances',
        power: '~6–10 W',
        summary: 'Best overall choice for smooth performance',
      },
    ],
    ctaDownload: 'Download RedBerry Image',
    ctaGuide: 'Continue to Setup Guide',
    items: [
      {
        id: 'raspberry-pi',
        title: 'Raspberry Pi 5 (8 GB) or Pi 4 (4–8 GB)',
        category: 'Recommended Hardware',
        badge: 'Core Board',
        summary:
          'A Raspberry Pi 5 with 8 GB RAM delivers the best chunk-generation performance and supports multiple Minecraft instances at once. A Raspberry Pi 4 (4 GB or 8 GB) works great for smaller groups.',
        specs: [
          '4 GB RAM: ideal for 1 server with 4–8 players',
          '8 GB RAM: ideal for 8–20+ players or multi-instance hosting',
          '64-bit ARMv8 CPU (Raspberry Pi 4 & Pi 5 officially supported)',
        ],
        affiliateLabel: 'View Raspberry Pi 5 (8 GB) *',
      },
      {
        id: 'microsd',
        title: 'microSD Card (32 GB+ A2 Rated)',
        category: 'Recommended Hardware',
        badge: 'Storage',
        summary:
          'Minecraft continuously writes chunks and backups. A fast A2-rated card (such as SanDisk Extreme or Samsung PRO Plus) prevents save lag and lasts significantly longer.',
        specs: [
          'At least 32 GB (64 GB recommended if you keep frequent backups)',
          'Application Performance Class A2 & UHS-I U3 / V30',
          'Reliable brand-name endurance to protect your worlds',
        ],
        affiliateLabel: 'View SanDisk Extreme 64 GB A2 *',
      },
      {
        id: 'power-supply',
        title: 'Official USB-C Power Supply (27 W Pi 5 / 15 W Pi 4)',
        category: 'Recommended Hardware',
        badge: 'Power',
        summary:
          'Phone chargers often drop voltage under heavy load. An official Raspberry Pi power supply protects your server against unexpected reboots and corrupted worlds.',
        specs: [
          'Raspberry Pi 5: Official 27 W USB-C PD Power Supply (5 V / 5 A)',
          'Raspberry Pi 4: Official 15 W USB-C Power Supply (5.1 V / 3 A)',
          'Designed for stable 24/7 continuous operation',
        ],
        affiliateLabel: 'View Pi 5 Starter Kit (incl. PSU & Cooler) *',
      },
      {
        id: 'cooling',
        title: 'Active Cooling & Case (Active Cooler)',
        category: 'Recommended Hardware',
        badge: 'Cooling',
        summary:
          'Generating new Minecraft chunks pushes the CPU hard. Active cooling prevents thermal throttling and keeps your server running smoothly at 20 TPS.',
        specs: [
          'Pi 5: Official Raspberry Pi Active Cooler or ventilated case',
          'Pi 4: Aluminum heatsink case or fan-cooled enclosure',
          'RedBerry displays live CPU temperature right in the dashboard',
        ],
        affiliateLabel: 'View Pi 5 4 GB Kit (incl. Case & Cooler) *',
      },
      {
        id: 'ethernet',
        title: 'Gigabit Ethernet Cable (Cat 6)',
        category: 'Recommended Hardware',
        badge: 'Networking',
        summary:
          'Plugging directly into your router gives you the lowest ping, zero packet loss, and instant plug-and-play access at http://redberry.local with no Wi-Fi setup required.',
        specs: [
          'Cat 6 or Cat 6a patch cable (1–3 meters depending on router placement)',
          'Plug & Play: DHCP + mDNS work automatically on first boot',
          'More stable latency than Wi-Fi for every connected player',
        ],
        affiliateLabel: 'Read Networking Notes',
      },
    ],
  },
  guide: {
    badge: 'Time needed: ~5–10 minutes · No Linux experience required',
    heading: 'Step-by-Step Setup Guide',
    lead: 'Six straightforward steps to go from a blank microSD card to a running Minecraft server on your Raspberry Pi 4 or Raspberry Pi 5.',
    stepsHeading: 'Setup in 6 Steps',
    step1: {
      titleBeforeCode: 'Download the RedBerry Image (',
      titleAfterCode: ')',
      bodyBeforeLink: `Download the latest RedBerry image file ${SITE.imageFilename} from our `,
      bodyLinkText: 'Download page',
      bodyAfterLink: ' or directly from GitHub Releases.',
      calloutTitle: 'Tip: Do not extract the archive',
      calloutBodyBeforeStrong: 'You do ',
      calloutStrong: 'not',
      calloutBodyAfterStrong:
        ' need to decompress the .img.xz file first. Raspberry Pi Imager reads compressed .img.xz images directly.',
      btnDownload: 'Go to Download Page',
      btnImager: 'Download Raspberry Pi Imager',
    },
    step2: {
      title: 'Flash Your microSD Card with Raspberry Pi Imager',
      introBeforeStrong:
        'Insert your microSD card (32 GB or larger) into your computer and launch the official ',
      introStrong: 'Raspberry Pi Imager',
      introAfterStrong: '. Select your operating system below:',
      tabs: {
        windows: 'Windows',
        macos: 'macOS',
        linux: 'Linux',
      },
      windowsSteps: [
        'Run the downloaded Raspberry Pi Imager .exe installer and open the app.',
        'Under Raspberry Pi Device, choose Raspberry Pi 5 or Raspberry Pi 4.',
        'Click Choose OS, scroll to the bottom, and select Use custom.',
        `Pick the downloaded ${SITE.imageFilename} file from your Downloads folder.`,
        'Click Choose Storage and select your microSD card (all existing data on the card will be erased).',
        'Click Next. When asked whether to apply OS customization settings, choose No — RedBerry comes pre-configured.',
        'Wait for writing and verification to finish, then safely eject the card.',
      ],
      macosSteps: [
        'Open the Raspberry Pi Imager .dmg, drag the app to Applications, and launch it.',
        'Select your Raspberry Pi model (Pi 5 or Pi 4).',
        `Click Choose OS → scroll to the bottom → Use custom, and pick ${SITE.imageFilename}.`,
        'Click Choose Storage and select your microSD card.',
        'Click Next and choose No for OS customization (no manual SSH setup required).',
        'Enter your macOS administrator password if prompted to grant disk-writing permission.',
        'Once writing completes, macOS automatically unmounts the card so you can remove it.',
      ],
      linuxSteps: [
        'Install Raspberry Pi Imager via your package manager (for example sudo apt install rpi-imager or Flatpak) and run rpi-imager.',
        'Select your Raspberry Pi model (Pi 5 or Pi 4).',
        `Select Choose OS → Use custom → ${SITE.imageFilename}.`,
        'Select your microSD card under Choose Storage.',
        'Click Next and choose No for OS customization — RedBerry automatically configures networking, mDNS, and services.',
        'Wait for verification to complete and remove the microSD card.',
      ],
      calloutTitle: 'No manual SSH required',
      calloutBody:
        'You do not need to enable SSH or create a Linux user in Raspberry Pi Imager. RedBerry boots directly as a self-contained server appliance with its web dashboard ready.',
    },
    step3: {
      title: 'Insert SD Card, Plug In Cables & Wait 1–2 Minutes',
      items: [
        'Insert the flashed microSD card into your Raspberry Pi.',
        'Connect your Raspberry Pi to your router or network switch using an Ethernet cable.',
        'Connect your official USB-C power supply last. The Pi boots automatically.',
        'Wait about 1 to 2 minutes on first boot: RedBerry automatically expands the filesystem to use your full microSD capacity and starts the service.',
      ],
    },
    step4: {
      titleBeforeCode: 'Open ',
      titleAfterCode: ' in Your Browser',
      intro:
        'On any computer, phone, or tablet connected to the same home network, open your browser and navigate to:',
      codeHeader: 'Local network web address',
      noPasswordBeforeStrong: 'To keep setup frictionless, RedBerry starts on your local network ',
      noPasswordStrong: 'without a password prompt',
      noPasswordAfterStrong:
        '. You will land directly on the bilingual (EN/DE) admin dashboard.',
      calloutTitleBeforeCode: 'If ',
      calloutTitleAfterCode: ' does not load',
      calloutBodyBeforeCode1: "Open your router's admin page, look for the device named ",
      calloutBodyBetween:
        ' in your connected devices list, and enter its IP address in your browser instead — for example ',
      calloutBodyAfterCode2: '.',
    },
    step5: {
      title: 'Create Your First Minecraft Instance, Start & Join',
      items: [
        'In the RedBerry dashboard, click Create New Instance.',
        'Give your server a name (e.g., Survival World) and pick your engine: PaperMC, Purpur, Leaf, Fabric, or Vanilla.',
        'Choose your Minecraft version and RAM allocation — RedBerry automatically picks Java 21 or Java 25 and RAM Guard suggests a safe memory limit.',
        'Check the box to accept the Mojang Minecraft EULA and click Create.',
        'Click Start — RedBerry downloads the server JAR and generates your world (the first start takes 1–3 minutes).',
        'Launch Minecraft Java Edition → Multiplayer → Add Server and enter redberry.local:25565 (or YOUR-PI-IP:25565) as the server address.',
      ],
    },
    step6: {
      title: 'Optional: Enable a Password & 1-Click OTA Updates',
      intro:
        'Once your world is up and running, you can manage security and software updates directly in the browser:',
      authStrong: 'Enable Admin Login:',
      authBody:
        ' Go to System → Security to set a username and password (hashed with Argon2id) whenever you want to restrict dashboard access on your network.',
      otaStrong: '1-Click OTA Updates:',
      otaBody:
        ' Under System → Updates, RedBerry checks for new releases and upgrades automatically with a single click. Your worlds, backups, and configs live strictly in /var/lib/redberry, separate from the application in /opt/redberry — with automatic rollback if a health check fails.',
    },
    faqHeading: 'Frequently Asked Questions (FAQ)',
    faqSubtitle: 'Answers about updates, networking, multiple instances, and playing with friends.',
    faqs: [
      {
        question: 'Are my Minecraft worlds really preserved during a 1-click update?',
        answer:
          'Yes. RedBerry strictly separates application binaries (/opt/redberry) from user data (/var/lib/redberry). During an OTA update, running servers are saved cleanly, the binary is replaced atomically, and a health check verifies the new version. If anything fails, RedBerry automatically rolls back to the previous version.',
      },
      {
        question: "How do I find my Pi's IP address if redberry.local doesn't resolve?",
        answer:
          "Some routers or network configurations do not forward mDNS (.local) lookups automatically. Open your router's admin dashboard (commonly 192.168.1.1 or 192.168.0.1) and look for the hostname redberry in the DHCP client list. You can use that IPv4 address directly in your browser and in Minecraft.",
      },
      {
        question: 'Can I run multiple Minecraft servers at the same time?',
        answer:
          'Yes! Each instance runs on its own port (such as 25565, 25566, 25567) and can use a different engine (PaperMC, Purpur, Leaf, Fabric, or Vanilla). Before starting an instance, the built-in RAM Guard checks available memory plus a system safety reserve so your Raspberry Pi never runs out of RAM.',
      },
      {
        question: 'How can friends outside my home network join my server?',
        answer:
          "By default, RedBerry is only reachable on your local network. To let friends connect over the internet, you can either forward TCP port 25565 on your router to your Raspberry Pi's IP address, or — even safer — use a VPN tunnel such as WireGuard. Never expose the admin dashboard port 80 directly to the public internet.",
      },
      {
        question: 'Can I run RedBerry over Wi-Fi instead of Ethernet?',
        answer:
          "We strongly recommend Ethernet for the lowest ping and zero packet loss. If you still prefer Wi-Fi, you can configure only your Wi-Fi credentials in Raspberry Pi Imager's OS customization menu before flashing the card.",
      },
    ],
  },
  download: {
    badgePrefix: 'Latest Release · ',
    heading: 'Download RedBerry',
    lead: 'Ready-to-flash 64-bit SD card image for Raspberry Pi 4 and Raspberry Pi 5. Hosted directly on GitHub Releases — free, ad-free, and open source.',
    cardBadge: 'Recommended Download · ARM64',
    cardDescription:
      'Includes Raspberry Pi OS Lite (64-bit), automatic Java 21 & 25 runtimes, mDNS (redberry.local), the lightweight RedBerry Go backend, and the bilingual EN/DE WCAG 2.2 AA web dashboard.',
    meta: {
      versionLabel: 'Version:',
      archLabel: 'Architecture:',
      archValue: '64-bit ARM64 (Pi 4 & Pi 5)',
      formatLabel: 'Format:',
      formatAfterCode: ' (flash directly with Raspberry Pi Imager)',
      licenseLabel: 'License:',
      licenseValue: 'MIT (Open Source)',
    },
    btnDownloadPrefix: 'Download ',
    btnDownloadSuffix: ' on GitHub Releases',
    btnGuide: 'Read Setup Guide',
    otaCalloutTitle: 'Already running RedBerry?',
    otaCalloutBeforeStrong: 'You do ',
    otaCalloutStrong: 'not',
    otaCalloutAfterStrong:
      ' need to re-flash your SD card! Simply open http://redberry.local and upgrade under System → Updates using the 1-click OTA updater. All worlds in /var/lib/redberry are preserved.',
    shaHeading: 'Verify Integrity (SHA256 Checksum)',
    shaIntroBeforeCode: 'Every GitHub Release includes a ',
    shaIntroAfterCode:
      ' file so you can verify your download is complete and untampered before flashing:',
    shaWindows: 'Windows (PowerShell)',
    shaMacos: 'macOS (Terminal)',
    shaLinux: 'Linux (Terminal)',
    changelogHeading: 'Changelog & OTA Updates',
    changelogBadgeSuffix: ' · Latest Release',
    changelogItems: [
      '5 Minecraft server engines supported directly in the UI: PaperMC, Purpur, Leaf, Fabric, and Vanilla.',
      'Automatic Java 21 & Java 25 runtime selection matching your chosen Minecraft version.',
      'Bilingual English & German (EN/DE) admin panel built to WCAG 2.2 AA standards with Light & Dark modes.',
      'Lightweight Go backend (~20 MB RAM) with SQLite, live telemetry (CPU, RAM, temperature), WebSocket console, and RAM Guard.',
      'Complete server.properties editor, whitelist/ops/bans management, scheduled backups, and opt-in Argon2id authentication.',
      'Data-safe 1-click OTA updater with SHA256 checksum verification and automatic rollback.',
    ],
    btnAllReleases: 'View All Release Notes on GitHub',
  },
};
