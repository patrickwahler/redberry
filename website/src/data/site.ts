export interface NavItem {
  label: string;
  href: string;
}

export interface HardwareItem {
  id: string;
  title: string;
  category: string;
  badge: string;
  summary: string;
  specs: string[];
  affiliateUrl: string;
  affiliateLabel: string;
}

export const SITE = {
  name: 'RedBerry',
  tagline: 'Open-Source Raspberry Pi Minecraft Server Software',
  version: 'v1.0.15',
  imageFilename: 'redberry-v1.0.15-arm64.img.xz',
  githubUrl: 'https://github.com/patrickwahler/redberry',
  releasesUrl: 'https://github.com/patrickwahler/redberry/releases/latest',
  contributingUrl: 'https://github.com/patrickwahler/redberry/blob/main/CONTRIBUTING.md',
  licenseUrl: 'https://github.com/patrickwahler/redberry/blob/main/LICENSE',
  sponsorsUrl: 'https://github.com/sponsors/patrickwahler',
  kofiUrl: 'https://ko-fi.com/bitekenny',
  creatorUrl: 'https://bitekenny.com/',
  imagerUrl: 'https://www.raspberrypi.com/software/',
  siteOrigin: 'https://redberry.com.de',
} as const;

export const HARDWARE_AFFILIATE_URLS: Record<
  'raspberry-pi' | 'microsd' | 'power-supply' | 'cooling' | 'ethernet',
  string
> = {
  'raspberry-pi': 'https://link.amazon/B0g4JMyf1',
  microsd: 'https://link.amazon/B0cTwzG0Z',
  'power-supply': 'https://link.amazon/B053ELNme',
  cooling: 'https://link.amazon/B0dHHiPEK',
  ethernet: 'https://www.raspberrypi.com/documentation/computers/getting-started.html',
};

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Setup Guide', href: '/guide' },
  { label: 'Hardware', href: '/hardware' },
  { label: 'Download', href: '/download' },
];

export const HARDWARE_ITEMS: HardwareItem[] = [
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
    affiliateUrl: 'https://link.amazon/B0g4JMyf1',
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
    affiliateUrl: 'https://link.amazon/B0cTwzG0Z',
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
    affiliateUrl: 'https://link.amazon/B053ELNme',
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
    affiliateUrl: 'https://link.amazon/B0dHHiPEK',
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
    affiliateUrl: 'https://www.raspberrypi.com/documentation/computers/getting-started.html',
    affiliateLabel: 'Read Networking Notes',
  },
];
