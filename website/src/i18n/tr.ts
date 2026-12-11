import { SITE } from '../data/site';
import type { Translations } from './types';

export const tr: Translations = {
  meta: {
    tagline: 'Raspberry Pi için Açık Kaynak Minecraft Sunucu Yazılımı',
    keywords:
      'Minecraft sunucusu Raspberry Pi, Raspberry Pi 5 Minecraft sunucusu, Raspberry Pi 4 Minecraft sunucusu, PaperMC Purpur Leaf Fabric Vanilla Raspberry Pi, Java 21 Java 25 ARM64, kendi barındırdığın Minecraft paneli, Raspberry Pi OS imajı img.xz, RedBerry Minecraft',
    pages: {
      home: {
        title: 'Ana Sayfa',
        description:
          'RedBerry, Raspberry Pi 4 veya 5 cihazınızı 5 motorlu (PaperMC, Purpur, Leaf, Fabric, Vanilla) ve otomatik Java 21 & 25 destekli hafif, açık kaynak bir Minecraft sunucusuna dönüştürür — yazdır, başlat ve oyna.',
      },
      guide: {
        title: 'Adım Adım Kurulum Rehberi',
        description:
          'Yeni başlayanlar için RedBerry kurulum rehberi: Raspberry Pi Imager ile SD kartı yazdırın, redberry.local adresini açın, ilk Minecraft sunucunuzu başlatın ve tek tıkla OTA güncellemelerini kullanın.',
      },
      hardware: {
        title: 'Donanım Listesi',
        description:
          'RedBerry Raspberry Pi Minecraft sunucusu için önerilen donanımlar: Raspberry Pi 4/5, A2 microSD kart, resmi güç kaynağı, aktif soğutma ve Gigabit Ethernet.',
      },
      download: {
        title: 'İndir',
        description: `Resmi RedBerry Raspberry Pi imajını (${SITE.imageFilename}) GitHub Releases üzerinden indirin — SHA256 doğrulama ve sürüm notlarıyla birlikte.`,
      },
    },
  },
  a11y: {
    skipToMain: 'Ana içeriğe geç',
    homeAriaLabel: 'RedBerry Ana Sayfa',
    primaryNav: 'Ana gezinme',
    languageSwitcher: 'Dil seçimi',
    themeSwitchToDark: 'Koyu temaya geç',
    themeSwitchToLight: 'Açık temaya geç',
    themeLabelDark: 'Koyu',
    themeLabelLight: 'Açık',
    menuButton: 'Menü',
    copyButton: 'Kopyala',
    copiedButton: 'Kopyalandı',
    copySuccess: 'Komut panoya kopyalandı.',
    copyError: 'Kopyalama başarısız oldu. Lütfen metni manuel olarak seçip kopyalayın.',
    heroStatsLabel: 'Öne çıkan özellikler',
    previewLabel: 'RedBerry Kontrol Paneli örnek görünümü',
    osTabsLabel: 'Raspberry Pi Imager için işletim sistemi',
  },
  nav: {
    home: 'Ana Sayfa',
    guide: 'Kurulum',
    hardware: 'Donanım',
    download: 'İndir',
    github: 'GitHub',
  },
  footer: {
    brandHeading: `${SITE.name} — Açık Kaynak Minecraft İşletim Sistemi`,
    brandSummaryBeforeLicense:
      'Raspberry Pi 4 & 5 için ücretsiz, hafif Minecraft sunucu yazılımı. ',
    licenseName: 'MIT Lisansı',
    brandSummaryAfterLicense: ' ile yayınlanmıştır.',
    docsHeading: 'Dokümantasyon',
    docLinks: {
      home: 'Ana Sayfa',
      guide: 'Adım Adım Kurulum Rehberi',
      hardware: 'Donanım Listesi',
      download: 'İmajı İndir',
    },
    communityHeading: 'Açık Kaynak & Topluluk',
    communityLinks: {
      github: 'GitHub Deposu',
      contributing: 'Katkı Rehberi',
      releases: 'Sürümler & Değişiklik Günlüğü',
      sponsors: 'Projeyi Destekle',
    },
    bottomLeft: 'RedBerry %100 Açık Kaynaktır (MIT Lisansı) — abonelik yok, ödeme duvarı yok.',
    bottomRight:
      'Minecraft, Mojang AB’nin tescilli markasıdır. Mojang veya Raspberry Pi ile resmi bir bağlantısı yoktur.',
  },
  sponsor: {
    badge: '%100 Açık Kaynak · MIT Lisansı',
    heading: 'Herkes için ücretsiz — açık olarak geliştiriliyor',
    description:
      'RedBerry tamamen açık kaynaklı, reklamsız ve ödeme duvarsızdır. RedBerry size zaman kazandırıyor veya topluluğunuza güç veriyorsa projeye GitHub yıldızı, pull request ya da test donanımı ve barındırma için isteğe bağlı bağışla destek olabilirsiniz.',
    contributeGithub: 'GitHub’da Katkıda Bulun',
    githubSponsors: 'GitHub Sponsors',
    supportKofi: 'Ko-fi üzerinden Destekle',
    creatorSite: 'bitekenny.com',
  },
  home: {
    heroBadge: `Açık Kaynak · MIT Lisansı · Raspberry Pi 4 & 5 · ${SITE.version}`,
    heroTitle: 'Raspberry Pi cihazınızı 5 dakikada Minecraft sunucusuna dönüştürün.',
    heroLeadBeforeCode:
      'RedBerry, Raspberry Pi için hafif ve tamamen ücretsiz bir işletim sistemi imajıdır. SD kartınızı yazdırın, kabloları takın ve PaperMC, Purpur, Leaf, Fabric veya Vanilla dünyalarınızı doğrudan tarayıcınızdan ',
    heroLeadAfterCode: ' adresinde yönetin.',
    ctaDownload: `İmajı İndir (${SITE.version})`,
    ctaGuide: 'Adım Adım Kurulum Rehberi',
    stats: [
      { value: '~20 MB', label: 'Go arka ucunun kullandığı RAM' },
      { value: '5 Motor', label: 'Paper, Purpur, Leaf, Fabric, Vanilla' },
      { value: 'Java 21 & 25', label: 'Otomatik çalışma zamanı seçimi' },
      { value: 'EN / DE Arayüz', label: 'WCAG 2.2 AA çift dilli panel' },
    ],
    preview: {
      cpuLabel: 'CPU Yükü',
      ramLabel: 'Boş RAM',
      tempLabel: 'Sıcaklık',
      instance1Name: 'Aile Hayatta Kalma',
      instance1Meta: 'PaperMC 1.21.4 · Port 25565 · 3,0 GB RAM',
      instance1Status: 'Çevrimiçi · 5/12',
      instance2Name: 'Modlu Fabric Laboratuvarı',
      instance2Meta: 'Fabric 1.21.4 · Port 25566 · 2,0 GB RAM',
      instance2Status: 'Durduruldu',
    },
    featuresHeading: 'Raspberry Pi’da maksimum performans için tasarlandı',
    featuresSubtitle:
      'Ağır web yığınları yok, Docker yükü yok ve terminal gerekmez: RedBerry, Pi donanımınızdan en yüksek verimi alır.',
    features: [
      {
        num: '01',
        title: 'Tak & Çalıştır',
        codeBadge: '.img.xz',
        description:
          'Yazdırmaya hazır 64 bit Raspberry Pi imajı. Raspberry Pi Imager ile yazdırın — otomatik Java 21 & 25, mDNS (redberry.local) ve sunucu servisi kutudan çıktığı gibi çalışır.',
      },
      {
        num: '02',
        title: '~20 MB RAM Go Arka Ucu',
        description:
          'Tek statik Go ikili dosyası minimum bellek ve boşta neredeyse sıfır CPU kullanır; böylece Minecraft dünyalarınız için mümkün olan en fazla RAM kalır.',
      },
      {
        num: '03',
        title: 'Çoklu Örnek & RAM Guard',
        description:
          'Farklı portlarda birden fazla Minecraft sunucusunu yan yana çalıştırın. Yerleşik RAM Guard bellek aşımını önleyerek Pi’nizi kararlı tutar.',
      },
      {
        num: '04',
        title: '5 Sunucu Motoru & Oto Java 21/25',
        description:
          'PaperMC, Purpur, Leaf, Fabric veya resmi Vanilla sürümlerini doğrudan tarayıcıdan kurun. RedBerry, Minecraft sürümünüze uygun Java 21 veya Java 25’i otomatik seçer.',
      },
      {
        num: '05',
        title: 'Tek Tıkla OTA Güncellemeleri',
        description:
          'RedBerry’yi doğrudan web arayüzünden güncelleyin. Uygulama dosyaları (/opt/redberry) ve dünyalar (/var/lib/redberry) kesin biçimde ayrılmıştır; SHA256 doğrulama ve otomatik geri alma içerir.',
      },
      {
        num: '06',
        title: 'Çift Dilli EN/DE & WCAG 2.2 AA',
        description:
          'Web yönetim paneli İngilizce ve Almanca dillerinde, yüksek kontrastlı Açık & Koyu temalar, tam klavye erişimi ve mobil uyumlu düzen ile gelir.',
      },
    ],
    quickstartHeading: 'Boş SD karttan oyuna 3 adımda',
    quickstartSubtitle: 'Linux deneyimi gerekmez ve tek bir terminal komutu bile yazmanız gerekmez.',
    quickstartSteps: [
      {
        num: '1',
        title: 'İmajı yazdırın',
        description: `${SITE.imageFilename} dosyasını indirin ve resmi Raspberry Pi Imager ile microSD kartınıza yazdırın.`,
      },
      {
        num: '2',
        title: 'Takın & başlatın',
        description:
          'microSD kartı takın, Ethernet kablosunu ve USB-C güç kaynağını bağlayın; ilk açılışın tamamlanması için 1–2 dakika bekleyin.',
      },
      {
        num: '3',
        title: 'Oluşturun & oynayın',
        description:
          'http://redberry.local adresini açın, 5 motordan birini seçin (PaperMC, Purpur, Leaf, Fabric veya Vanilla), EULA’yı kabul edin ve Minecraft’tan bağlanın.',
      },
    ],
    quickstartCta: 'Adım Adım Tam Kurulum Rehberini Oku',
    hardwareHeading: 'Neye ihtiyacınız var: Donanım Listesi',
    hardwareSubtitle:
      'Dünya bozulması olmadan 7/24 güvenilir çalışma için bu beş bileşeni öneriyoruz. Boyutlandırma ve Pi 4 vs. Pi 5 karşılaştırmaları için donanım sayfamıza göz atın.',
    hardwareCta: 'Tam Donanım Listesini ve Önerileri Görüntüle',
  },
  hardware: {
    badge: 'Önerilen Donanım · Raspberry Pi 4 & 5',
    heading: 'Minecraft Sunucunuz için Donanım Listesi',
    lead: 'RedBerry herhangi bir 64 bit Raspberry Pi 4 veya Raspberry Pi 5 üzerinde çalışır. Kartınızı güvenilir bir güç kaynağı, aktif soğutma ve hızlı bir A2 microSD kartla eşleştirmek sunucunuzu 7/24 hızlı ve kararlı tutar.',
    checklistHeading: '5 Temel Bileşen',
    disclosureStrong: 'Şeffaflık notu:',
    disclosureBeforeStar: ' ',
    disclosureAfterStar:
      ' ile işaretli bağlantılar size ek maliyet çıkarmayan önerilen donanım iş ortaklığı bağlantılarıdır. RedBerry’nin kendisi her zaman %100 ücretsiz ve açık kaynaktır.',
    comparisonHeading: 'Oyuncu grubunuz için hangi Raspberry Pi uygun?',
    comparisonSubtitleBefore:
      'Dengeli görüş mesafesi (',
    comparisonSubtitleBetween: ' ila ',
    comparisonSubtitleAfter:
      ') ile PaperMC, Purpur veya Leaf çalıştıran güncel Minecraft sürümleri (1.21+) için tipik rehber değerleri.',
    tableCaption: 'RedBerry için desteklenen Raspberry Pi modellerinin performans karşılaştırması',
    tableHeaders: {
      model: 'Model',
      players: 'Önerilen Oyuncu',
      instances: 'Eşzamanlı Örnekler',
      power: 'Tipik Güç Tüketimi',
      summary: 'Özet',
    },
    comparisonRows: [
      {
        model: 'Raspberry Pi 4 (4 GB)',
        players: '4–8 oyuncu',
        instances: '1 örnek (en fazla ~2,8 GB RAM)',
        power: '~4–6 W',
        summary: 'Küçük arkadaş grupları için harika başlangıç',
      },
      {
        model: 'Raspberry Pi 4 (8 GB)',
        players: '6–12 oyuncu',
        instances: '1–2 örnek',
        power: '~5–7 W',
        summary: 'Yedekler ve ikinci bir dünya için ekstra alan',
      },
      {
        model: 'Raspberry Pi 5 (4 GB)',
        players: '6–12 oyuncu',
        instances: '1 örnek (en fazla ~2,8 GB RAM)',
        power: '~5–9 W',
        summary: 'Çok daha hızlı chunk üretimi ve dünya kaydı',
      },
      {
        model: 'Raspberry Pi 5 (8 GB)',
        players: '10–20+ oyuncu',
        instances: '2–3 eşzamanlı örnek',
        power: '~6–10 W',
        summary: 'Akıcı performans için en iyi genel seçim',
      },
    ],
    ctaDownload: 'RedBerry İmajını İndir',
    ctaGuide: 'Kurulum Rehberine Geç',
    items: [
      {
        id: 'raspberry-pi',
        title: 'Raspberry Pi 5 (8 GB) veya Pi 4 (4–8 GB)',
        category: 'Önerilen Donanım',
        badge: 'Ana Kart',
        summary:
          '8 GB RAM’li Raspberry Pi 5 en iyi chunk üretim performansını sunar ve aynı anda birden fazla Minecraft örneğini destekler. Raspberry Pi 4 (4 GB veya 8 GB) küçük gruplar için gayet yeterlidir.',
        specs: [
          '4 GB RAM: 4–8 oyunculu 1 sunucu için ideal',
          '8 GB RAM: 8–20+ oyuncu veya çoklu örnek barındırma için ideal',
          '64 bit ARMv8 CPU (Raspberry Pi 4 & Pi 5 resmi olarak desteklenir)',
        ],
        affiliateLabel: 'Raspberry Pi 5 (8 GB) İncele *',
      },
      {
        id: 'microsd',
        title: 'microSD Kart (32 GB+ A2 Sınıfı)',
        category: 'Önerilen Donanım',
        badge: 'Depolama',
        summary:
          'Minecraft sürekli chunk ve yedek yazar. Hızlı bir A2 sınıfı kart (SanDisk Extreme veya Samsung PRO Plus gibi) kayıt gecikmelerini önler ve çok daha uzun ömürlü olur.',
        specs: [
          'En az 32 GB (sık yedek alıyorsanız 64 GB önerilir)',
          'Uygulama Performans Sınıfı A2 & UHS-I U3 / V30',
          'Dünyalarınızı korumak için güvenilir marka dayanıklılığı',
        ],
        affiliateLabel: 'SanDisk Extreme 64 GB A2 İncele *',
      },
      {
        id: 'power-supply',
        title: 'Resmi USB-C Güç Kaynağı (Pi 5 için 27 W / Pi 4 için 15 W)',
        category: 'Önerilen Donanım',
        badge: 'Güç',
        summary:
          'Telefon şarj cihazları yüksek yük altında sık sık voltaj düşürür. Resmi Raspberry Pi güç kaynağı sunucunuzu beklenmedik yeniden başlatmalara ve bozuk dünyalara karşı korur.',
        specs: [
          'Raspberry Pi 5: Resmi 27 W USB-C PD Güç Kaynağı (5 V / 5 A)',
          'Raspberry Pi 4: Resmi 15 W USB-C Güç Kaynağı (5,1 V / 3 A)',
          '7/24 kesintisiz ve kararlı çalışma için tasarlandı',
        ],
        affiliateLabel: 'Pi 5 Başlangıç Kiti (Güç & Soğutucu Dahil) İncele *',
      },
      {
        id: 'cooling',
        title: 'Aktif Soğutma & Kasa (Active Cooler)',
        category: 'Önerilen Donanım',
        badge: 'Soğutma',
        summary:
          'Yeni Minecraft chunk’ları üretmek CPU’yu yoğun biçimde zorlar. Aktif soğutma ısıl kısıtlamayı önler ve sunucunuzu 20 TPS’te akıcı tutar.',
        specs: [
          'Pi 5: Resmi Raspberry Pi Active Cooler veya havalandırmalı kasa',
          'Pi 4: Alüminyum soğutuculu kasa veya fanlı kasa',
          'RedBerry canlı CPU sıcaklığını doğrudan kontrol panelinde gösterir',
        ],
        affiliateLabel: 'Pi 5 4 GB Kiti (Kasa & Soğutucu Dahil) İncele *',
      },
      {
        id: 'ethernet',
        title: 'Gigabit Ethernet Kablosu (Cat 6)',
        category: 'Önerilen Donanım',
        badge: 'Ağ',
        summary:
          'Doğrudan modeminize bağlanmak en düşük ping’i, sıfır paket kaybını ve Wi-Fi kurulumu gerektirmeden http://redberry.local adresine anında tak-çalıştır erişimi sağlar.',
        specs: [
          'Cat 6 veya Cat 6a ağ kablosu (modem konumuna göre 1–3 metre)',
          'Tak & Çalıştır: DHCP + mDNS ilk açılışta otomatik çalışır',
          'Bağlı tüm oyuncular için Wi-Fi’dan çok daha kararlı gecikme süresi',
        ],
        affiliateLabel: 'Ağ Notlarını Oku',
      },
    ],
  },
  guide: {
    badge: 'Tahmini süre: ~5–10 dakika · Linux deneyimi gerekmez',
    heading: 'Adım Adım Kurulum Rehberi',
    lead: 'Boş bir microSD karttan Raspberry Pi 4 veya Raspberry Pi 5 üzerinde çalışan bir Minecraft sunucusuna ulaşmak için altı basit adım.',
    stepsHeading: '6 Adımda Kurulum',
    step1: {
      titleBeforeCode: 'RedBerry İmajını İndirin (',
      titleAfterCode: ')',
      bodyBeforeLink: `En güncel RedBerry imaj dosyasını (${SITE.imageFilename}) `,
      bodyLinkText: 'İndirme sayfamızdan',
      bodyAfterLink: ' veya doğrudan GitHub Releases üzerinden indirin.',
      calloutTitle: 'İpucu: Arşivi dışa çıkarmayın',
      calloutBodyBeforeStrong: '.img.xz dosyasını önceden açmanız ',
      calloutStrong: 'gerekmez',
      calloutBodyAfterStrong:
        '. Raspberry Pi Imager sıkıştırılmış .img.xz imajlarını doğrudan okuyabilir.',
      btnDownload: 'İndirme Sayfasına Git',
      btnImager: 'Raspberry Pi Imager’ı İndir',
    },
    step2: {
      title: 'microSD Kartınızı Raspberry Pi Imager ile Yazdırın',
      introBeforeStrong:
        'microSD kartınızı (32 GB veya üzeri) bilgisayarınıza takın ve resmi ',
      introStrong: 'Raspberry Pi Imager',
      introAfterStrong: ' uygulamasını başlatın. Aşağıdan işletim sisteminizi seçin:',
      tabs: {
        windows: 'Windows',
        macos: 'macOS',
        linux: 'Linux',
      },
      windowsSteps: [
        'İndirdiğiniz Raspberry Pi Imager .exe kurulum dosyasını çalıştırın ve uygulamayı açın.',
        'Raspberry Pi Cihazı bölümünde Raspberry Pi 5 veya Raspberry Pi 4 seçeneğini belirleyin.',
        'İşletim Sistemi Seç’e tıklayın, en alta kaydırın ve Özel imaj kullan seçeneğini seçin.',
        `İndirilenler klasörünüzden ${SITE.imageFilename} dosyasını seçin.`,
        'Depolama Seç’e tıklayın ve microSD kartınızı seçin (karttaki tüm mevcut veriler silinecektir).',
        'İleri’ye tıklayın. İşletim sistemi özelleştirme ayarlarını uygulamak isteyip istemediğiniz sorulduğunda Hayır seçin — RedBerry önceden yapılandırılmıştır.',
        'Yazma ve doğrulama işleminin bitmesini bekleyin, ardından kartı güvenle çıkarın.',
      ],
      macosSteps: [
        'Raspberry Pi Imager .dmg dosyasını açın, uygulamayı Uygulamalar klasörüne sürükleyin ve çalıştırın.',
        'Raspberry Pi modelinizi seçin (Pi 5 veya Pi 4).',
        `İşletim Sistemi Seç → en alta kaydır → Özel imaj kullan yolunu izleyip ${SITE.imageFilename} dosyasını seçin.`,
        'Depolama Seç’e tıklayın ve microSD kartınızı seçin.',
        'İleri’ye tıklayın ve işletim sistemi özelleştirmesi için Hayır seçin (manuel SSH kurulumu gerekmez).',
        'Disk yazma izni istenirse macOS yönetici parolanızı girin.',
        'Yazma tamamlandığında macOS kartı otomatik olarak çıkarır, böylece güvenle alabilirsiniz.',
      ],
      linuxSteps: [
        'Paket yöneticinizle Raspberry Pi Imager’ı kurun (örneğin sudo apt install rpi-imager veya Flatpak) ve rpi-imager komutunu çalıştırın.',
        'Raspberry Pi modelinizi seçin (Pi 5 veya Pi 4).',
        `İşletim Sistemi Seç → Özel imaj kullan → ${SITE.imageFilename} yolunu izleyin.`,
        'Depolama Seç altında microSD kartınızı seçin.',
        'İleri’ye tıklayın ve özelleştirme için Hayır seçin — RedBerry ağı, mDNS’yi ve servisleri otomatik yapılandırır.',
        'Doğrulama tamamlandığında microSD kartı çıkarın.',
      ],
      calloutTitle: 'Manuel SSH gerekmez',
      calloutBody:
        'Raspberry Pi Imager içinde SSH etkinleştirmeniz veya Linux kullanıcısı oluşturmanız gerekmez. RedBerry, web kontrol paneli hazır bağımsız bir sunucu cihazı olarak doğrudan açılır.',
    },
    step3: {
      title: 'SD Kartı Takın, Kabloları Bağlayın ve 1–2 Dakika Bekleyin',
      items: [
        'Yazdırdığınız microSD kartı Raspberry Pi’nize takın.',
        'Bir Ethernet kablosuyla Raspberry Pi’nizi modeminize veya ağ anahtarınıza bağlayın.',
        'Resmi USB-C güç kaynağını en son takın. Pi otomatik olarak açılır.',
        'İlk açılışta yaklaşık 1–2 dakika bekleyin: RedBerry dosya sistemini otomatik olarak microSD kartın tamamına genişletir ve servisi başlatır.',
      ],
    },
    step4: {
      titleBeforeCode: 'Tarayıcınızda ',
      titleAfterCode: ' Adresini Açın',
      intro:
        'Aynı ev ağına bağlı herhangi bir bilgisayar, telefon veya tablette tarayıcınızı açıp şu adrese gidin:',
      codeHeader: 'Yerel ağ web adresi',
      noPasswordBeforeStrong:
        'Kurulumu zahmetsiz tutmak için RedBerry yerel ağınızda ',
      noPasswordStrong: 'parola sormadan',
      noPasswordAfterStrong:
        ' başlar. Doğrudan çift dilli (EN/DE) yönetim paneline ulaşırsınız.',
      calloutTitleBeforeCode: '',
      calloutTitleAfterCode: ' yüklenmezse',
      calloutBodyBeforeCode1:
        'Modeminizin yönetim arayüzünü açın, bağlı cihazlar listesinde ',
      calloutBodyBetween:
        ' adlı cihazı bulun ve bunun yerine IP adresini tarayıcınıza girin — örneğin ',
      calloutBodyAfterCode2: '.',
    },
    step5: {
      title: 'İlk Minecraft Örneğinizi Oluşturun, Başlatın ve Katılın',
      items: [
        'RedBerry panelinde Create New Instance (Yeni Örnek Oluştur) düğmesine tıklayın.',
        'Sunucunuza bir ad verin (örn. Survival World) ve motorunuzu seçin: PaperMC, Purpur, Leaf, Fabric veya Vanilla.',
        'Minecraft sürümünüzü ve RAM miktarını seçin — RedBerry otomatik olarak Java 21 veya Java 25 seçer ve RAM Guard güvenli bir bellek sınırı önerir.',
        'Mojang Minecraft EULA’sını kabul etme kutusunu işaretleyin ve Create’e tıklayın.',
        'Start’a tıklayın — RedBerry sunucu JAR dosyasını indirir ve dünyanızı oluşturur (ilk başlatma 1–3 dakika sürer).',
        'Minecraft Java Edition → Çok Oyunculu → Sunucu Ekle adımlarını izleyin ve sunucu adresi olarak redberry.local:25565 (veya PI-IP-ADRESINIZ:25565) girin.',
      ],
    },
    step6: {
      title: 'İsteğe Bağlı: Parola Etkinleştirme & Tek Tıkla OTA Güncellemeleri',
      intro:
        'Dünyanız çalışmaya başladıktan sonra güvenliği ve yazılım güncellemelerini doğrudan tarayıcıdan yönetebilirsiniz:',
      authStrong: 'Yönetici Girişini Etkinleştir:',
      authBody:
        ' Ağınızda kontrol paneline erişimi kısıtlamak istediğinizde System → Security üzerinden bir kullanıcı adı ve parola (Argon2id ile özetlenmiş) belirleyebilirsiniz.',
      otaStrong: 'Tek Tıkla OTA Güncellemeleri:',
      otaBody:
        ' System → Updates altında RedBerry yeni sürümleri denetler ve tek tıkla otomatik günceller. Dünyalarınız, yedekleriniz ve ayarlarınız /opt/redberry içindeki uygulamadan ayrı olarak /var/lib/redberry dizininde saklanır — sağlık kontrolü başarısız olursa otomatik geri alma devreye girer.',
    },
    faqHeading: 'Sıkça Sorulan Sorular (SSS)',
    faqSubtitle:
      'Güncellemeler, ağ ayarları, çoklu örnekler ve arkadaşlarınızla oynama hakkında yanıtlar.',
    faqs: [
      {
        question: 'Tek tıkla güncelleme sırasında Minecraft dünyalarım gerçekten korunur mu?',
        answer:
          'Evet. RedBerry uygulama ikili dosyalarını (/opt/redberry) kullanıcı verilerinden (/var/lib/redberry) kesin biçimde ayırır. OTA güncellemesi sırasında çalışan sunucular temiz biçimde kaydedilir, ikili dosya atomik olarak değiştirilir ve sağlık kontrolü yeni sürümü doğrular. Bir sorun çıkarsa RedBerry otomatik olarak önceki sürüme geri döner.',
      },
      {
        question: 'redberry.local açılmıyorsa Pi’min IP adresini nasıl bulurum?',
        answer:
          'Bazı modemler veya ağ yapılandırmaları mDNS (.local) sorgularını otomatik iletmez. Modeminizin yönetim panelini açın (genellikle 192.168.1.1 veya 192.168.0.1) ve DHCP istemci listesinde redberry ana bilgisayar adını bulun. Bu IPv4 adresini hem tarayıcıda hem Minecraft’ta doğrudan kullanabilirsiniz.',
      },
      {
        question: 'Aynı anda birden fazla Minecraft sunucusu çalıştırabilir miyim?',
        answer:
          'Evet! Her örnek kendi portunda çalışır (ör. 25565, 25566, 25567) ve farklı bir motor kullanabilir (PaperMC, Purpur, Leaf, Fabric veya Vanilla). Bir örneği başlatmadan önce yerleşik RAM Guard boş belleği ve sistem güvenlik payını kontrol ederek Raspberry Pi’nin RAM’inin dolmasını önler.',
      },
      {
        question: 'Ev ağımın dışındaki arkadaşlarım sunucuma nasıl katılabilir?',
        answer:
          'Varsayılan olarak RedBerry yalnızca yerel ağınızda erişilebilirdir. Arkadaşlarınızın internet üzerinden bağlanması için modeminizde TCP 25565 portunu Raspberry Pi’nizin IP adresine yönlendirebilir veya — daha da güvenlisi — WireGuard gibi bir VPN tüneli kullanabilirsiniz. Yönetim panelinin 80 portunu asla doğrudan genel internete açmayın.',
      },
      {
        question: 'RedBerry’yi Ethernet yerine Wi-Fi üzerinden çalıştırabilir miyim?',
        answer:
          'En düşük ping ve sıfır paket kaybı için Ethernet’i kesinlikle öneriyoruz. Yine de Wi-Fi tercih ediyorsanız, kartı yazdırmadan önce Raspberry Pi Imager’ın işletim sistemi özelleştirme menüsünde yalnızca Wi-Fi bilgilerinizi yapılandırabilirsiniz.',
      },
    ],
  },
  download: {
    badgePrefix: 'Son Sürüm · ',
    heading: 'RedBerry’yi İndir',
    lead: 'Raspberry Pi 4 ve Raspberry Pi 5 için yazdırmaya hazır 64 bit SD kart imajı. Doğrudan GitHub Releases üzerinde barındırılır — ücretsiz, reklamsız ve açık kaynak.',
    cardBadge: 'Önerilen İndirme · ARM64',
    cardDescription:
      'Raspberry Pi OS Lite (64 bit), otomatik Java 21 & 25 çalışma zamanları, mDNS (redberry.local), hafif RedBerry Go arka ucu ve WCAG 2.2 AA uyumlu çift dilli EN/DE web kontrol panelini içerir.',
    meta: {
      versionLabel: 'Sürüm:',
      archLabel: 'Mimari:',
      archValue: '64 bit ARM64 (Pi 4 & Pi 5)',
      formatLabel: 'Biçim:',
      formatAfterCode: ' (Raspberry Pi Imager ile doğrudan yazdırın)',
      licenseLabel: 'Lisans:',
      licenseValue: 'MIT (Açık Kaynak)',
    },
    btnDownloadPrefix: 'GitHub Releases’ten ',
    btnDownloadSuffix: ' İndir',
    btnGuide: 'Kurulum Rehberini Oku',
    otaCalloutTitle: 'Zaten RedBerry kullanıyor musunuz?',
    otaCalloutBeforeStrong: 'SD kartınızı yeniden yazdırmanız ',
    otaCalloutStrong: 'gerekmez',
    otaCalloutAfterStrong:
      '! Sadece http://redberry.local adresini açın ve System → Updates altından tek tıkla OTA güncelleyici ile yükseltin. /var/lib/redberry içindeki tüm dünyalar korunur.',
    shaHeading: 'Bütünlüğü Doğrula (SHA256 Sağlama Toplamı)',
    shaIntroBeforeCode: 'Her GitHub sürümü bir ',
    shaIntroAfterCode:
      ' dosyası içerir; böylece yazdırmadan önce indirmenizin eksiksiz ve değiştirilmemiş olduğunu doğrulayabilirsiniz:',
    shaWindows: 'Windows (PowerShell)',
    shaMacos: 'macOS (Terminal)',
    shaLinux: 'Linux (Terminal)',
    changelogHeading: 'Değişiklik Günlüğü & OTA Güncellemeleri',
    changelogBadgeSuffix: ' · Son Sürüm',
    changelogItems: [
      'Arayüzde doğrudan desteklenen 5 Minecraft sunucu motoru: PaperMC, Purpur, Leaf, Fabric ve Vanilla.',
      'Seçtiğiniz Minecraft sürümüne uygun otomatik Java 21 & Java 25 çalışma zamanı seçimi.',
      'Açık & Koyu temalarla WCAG 2.2 AA standartlarına uygun İngilizce ve Almanca (EN/DE) yönetim paneli.',
      'SQLite, canlı telemetri (CPU, RAM, sıcaklık), WebSocket konsolu ve RAM Guard içeren hafif Go arka ucu (~20 MB RAM).',
      'Tam server.properties düzenleyicisi, whitelist/ops/bans yönetimi, zamanlanmış yedekler ve isteğe bağlı Argon2id kimlik doğrulaması.',
      'SHA256 sağlama toplamı doğrulaması ve otomatik geri alma ile veri güvenli tek tıkla OTA güncelleyici.',
    ],
    btnAllReleases: 'GitHub’daki Tüm Sürüm Notlarını Görüntüle',
  },
};
