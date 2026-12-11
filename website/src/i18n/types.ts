export const LOCALES = ['en', 'de', 'it', 'es', 'ru', 'fr', 'pt', 'pl', 'ja', 'zh', 'tr'] as const;
export const NON_DEFAULT_LOCALES = [
  'de',
  'it',
  'es',
  'ru',
  'fr',
  'pt',
  'pl',
  'ja',
  'zh',
  'tr',
] as const;

export type Locale = (typeof LOCALES)[number];
export type PageKey = 'home' | 'guide' | 'hardware' | 'download';

export interface LocaleMeta {
  code: string;
  nativeName: string;
  ogLocale: string;
}

export interface FeatureCard {
  num: string;
  title: string;
  codeBadge?: string;
  description: string;
}

export interface QuickStep {
  num: string;
  title: string;
  description: string;
}

export interface HardwareItemTranslation {
  id: 'raspberry-pi' | 'microsd' | 'power-supply' | 'cooling' | 'ethernet';
  title: string;
  category: string;
  badge: string;
  summary: string;
  specs: string[];
  affiliateLabel: string;
}

export interface ComparisonRow {
  model: string;
  players: string;
  instances: string;
  power: string;
  summary: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface Translations {
  meta: {
    tagline: string;
    keywords: string;
    pages: Record<PageKey, { title: string; description: string }>;
  };
  a11y: {
    skipToMain: string;
    homeAriaLabel: string;
    primaryNav: string;
    languageSwitcher: string;
    themeSwitchToDark: string;
    themeSwitchToLight: string;
    themeLabelDark: string;
    themeLabelLight: string;
    menuButton: string;
    copyButton: string;
    copiedButton: string;
    copySuccess: string;
    copyError: string;
    heroStatsLabel: string;
    previewLabel: string;
    osTabsLabel: string;
  };
  nav: {
    home: string;
    guide: string;
    hardware: string;
    download: string;
    github: string;
  };
  footer: {
    brandHeading: string;
    brandSummaryBeforeLicense: string;
    licenseName: string;
    brandSummaryAfterLicense: string;
    docsHeading: string;
    docLinks: {
      home: string;
      guide: string;
      hardware: string;
      download: string;
    };
    communityHeading: string;
    communityLinks: {
      github: string;
      contributing: string;
      releases: string;
      sponsors: string;
    };
    bottomLeft: string;
    bottomRight: string;
  };
  sponsor: {
    badge: string;
    heading: string;
    description: string;
    contributeGithub: string;
    githubSponsors: string;
    supportKofi: string;
    creatorSite: string;
  };
  home: {
    heroBadge: string;
    heroTitle: string;
    heroLeadBeforeCode: string;
    heroLeadAfterCode: string;
    ctaDownload: string;
    ctaGuide: string;
    stats: Array<{ value: string; label: string }>;
    preview: {
      cpuLabel: string;
      ramLabel: string;
      tempLabel: string;
      instance1Name: string;
      instance1Meta: string;
      instance1Status: string;
      instance2Name: string;
      instance2Meta: string;
      instance2Status: string;
    };
    featuresHeading: string;
    featuresSubtitle: string;
    features: FeatureCard[];
    quickstartHeading: string;
    quickstartSubtitle: string;
    quickstartSteps: QuickStep[];
    quickstartCta: string;
    hardwareHeading: string;
    hardwareSubtitle: string;
    hardwareCta: string;
  };
  hardware: {
    badge: string;
    heading: string;
    lead: string;
    checklistHeading: string;
    disclosureStrong: string;
    disclosureBeforeStar: string;
    disclosureAfterStar: string;
    comparisonHeading: string;
    comparisonSubtitleBefore: string;
    comparisonSubtitleBetween: string;
    comparisonSubtitleAfter: string;
    tableCaption: string;
    tableHeaders: {
      model: string;
      players: string;
      instances: string;
      power: string;
      summary: string;
    };
    comparisonRows: ComparisonRow[];
    ctaDownload: string;
    ctaGuide: string;
    items: HardwareItemTranslation[];
  };
  guide: {
    badge: string;
    heading: string;
    lead: string;
    stepsHeading: string;
    step1: {
      titleBeforeCode: string;
      titleAfterCode: string;
      bodyBeforeLink: string;
      bodyLinkText: string;
      bodyAfterLink: string;
      calloutTitle: string;
      calloutBodyBeforeStrong: string;
      calloutStrong: string;
      calloutBodyAfterStrong: string;
      btnDownload: string;
      btnImager: string;
    };
    step2: {
      title: string;
      introBeforeStrong: string;
      introStrong: string;
      introAfterStrong: string;
      tabs: {
        windows: string;
        macos: string;
        linux: string;
      };
      windowsSteps: string[];
      macosSteps: string[];
      linuxSteps: string[];
      calloutTitle: string;
      calloutBody: string;
    };
    step3: {
      title: string;
      items: string[];
    };
    step4: {
      titleBeforeCode: string;
      titleAfterCode: string;
      intro: string;
      codeHeader: string;
      noPasswordBeforeStrong: string;
      noPasswordStrong: string;
      noPasswordAfterStrong: string;
      calloutTitleBeforeCode: string;
      calloutTitleAfterCode: string;
      calloutBodyBeforeCode1: string;
      calloutBodyBetween: string;
      calloutBodyAfterCode2: string;
    };
    step5: {
      title: string;
      items: string[];
    };
    step6: {
      title: string;
      intro: string;
      authStrong: string;
      authBody: string;
      otaStrong: string;
      otaBody: string;
    };
    faqHeading: string;
    faqSubtitle: string;
    faqs: FaqItem[];
  };
  download: {
    badgePrefix: string;
    heading: string;
    lead: string;
    cardBadge: string;
    cardDescription: string;
    meta: {
      versionLabel: string;
      archLabel: string;
      archValue: string;
      formatLabel: string;
      formatAfterCode: string;
      licenseLabel: string;
      licenseValue: string;
    };
    btnDownloadPrefix: string;
    btnDownloadSuffix: string;
    btnGuide: string;
    otaCalloutTitle: string;
    otaCalloutBeforeStrong: string;
    otaCalloutStrong: string;
    otaCalloutAfterStrong: string;
    shaHeading: string;
    shaIntroBeforeCode: string;
    shaIntroAfterCode: string;
    shaWindows: string;
    shaMacos: string;
    shaLinux: string;
    changelogHeading: string;
    changelogBadgeSuffix: string;
    changelogItems: string[];
    btnAllReleases: string;
  };
}
