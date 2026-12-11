import type { HelpContent } from './types';

export const helpTr: HelpContent = {
  articles: {
    gamemode: {
      title: 'Survival Modundan Creative Moduna Geçiş (ve tersi)',
      summary:
        'Minecraft’ta Sunucu Ayarları bölümünden "gamemode" değerini değiştirmek varsayılan olarak yalnızca yeni katılan oyuncuları etkiler. Daha önce girmiş oyuncular kayıtlı modlarını korur.',
      bullets: [
        'Çalışırken anında değiştirme (yeniden başlatmadan): "Konsol ve Durum" sekmesinde "gamemode creative <OyuncuAdi>" (veya çevrimiçi herkes için "gamemode creative @a") komutunu çalıştırın.',
        'Katılan herkes için kalıcı yapma: "Sunucu Ayarları"nda "gamemode" değerini "creative" yapın VE "force-gamemode" seçeneğini etkinleştirip kaydedin, ardından sunucuyu yeniden başlatın.',
        'Oyun içi sohbetten değiştirme: Kendinizi "Oyuncular ve Listeler → Operatörler (ops)" listesine ekleyin; böylece sohbette "/gamemode creative" veya "/gamemode survival" kullanabilirsiniz.',
      ],
    },
    'whitelist-ops': {
      title: 'Beyaz Liste (Whitelist), Operatörler (OP) ve Yasaklamaları Yönetme',
      summary:
        'Yeni RedBerry sunucuları, yerel ağınızdaki arkadaşlarınızın hemen katılabilmesi için beyaz liste kapalı olarak başlar.',
      bullets: [
        'Beyaz listeyi canlı açıp kapatma: "Oyuncular ve Listeler → Beyaz Liste" sekmesinde üstteki "Beyaz listeyi etkinleştir" kutusunu kullanın. Sunucu çalışıyorsa yeniden başlatmadan anında geçerli olur.',
        'Operatörler (OP): Seviye 4 tam yönetici yetkisi verir (/stop ve /op dahil). /gamemode, /tp ve /give için Seviye 2 yeterlidir.',
        'Yasaklı oyuncular ve IP’ler: banned-players.json ve banned-ips.json dosyalarında saklanır. Canlı konsolda "ban <Oyuncu>" veya "pardon <Oyuncu>" komutlarını da kullanabilirsiniz.',
      ],
    },
    'seed-reset': {
      title: 'Dünya Tohumunu (Seed) Değiştirme veya Yeni Dünya Oluşturma',
      summary:
        'Minecraft, tohum değerini (level-seed) yalnızca yeni bir dünya klasörü ilk kez oluşturulurken okur.',
      bullets: [
        'Yeni bir seed uygulamak veya temiz bir dünya başlatmak için: "Sunucu Ayarları"nda istediğiniz "level-seed" değerini girin ve "level-name" değerini "world" yerine örn. "world2" yapın.',
        'Ayarları kaydedip sunucuyu yeniden başlatın — Minecraft hemen bu klasörde yeni bir dünya oluşturacaktır.',
        'Eski dünya klasörünüz diskte bozulmadan kalır; istediğiniz zaman geri dönebilirsiniz.',
      ],
    },
    'engines-bedrock': {
      title: 'Raspberry Pi İçin Hangi Sunucu Motoru En İyisidir? (Bedrock / GeyserMC dahil)',
      summary:
        'Raspberry Pi’de düşük RAM tüketimi ve tek çekirdek verimliliği çok önemlidir — Paper, Purpur, Leaf ve Fabric en iyi seçeneklerdir.',
      bullets: [
        'PaperMC, Purpur ve Leaf: Neredeyse tüm Raspberry Pi sunucuları için en iyi tercih. Düşük RAM/CPU kullanımı, standart Vanilla istemcilerle %100 uyumluluk ve tam eklenti desteği sunar.',
        'Fabric: Lithium veya FerriteCore gibi hafif sunucu performans modları için harikadır. Ağır Forge/NeoForge mod paketleri genellikle Raspberry Pi belleğini aşar.',
        'Bedrock oyuncuları (konsol, telefon, tablet): Paper veya Purpur sunucusu kurup GeyserMC (+ Floodgate) eklentisini ekleyerek Bedrock ve Java oyuncularının birlikte oynamasını sağlayabilirsiniz.',
        'Neden Raspberry Pi’de Folia değil? Folia yalnızca 16+ CPU çekirdekli büyük sunucularda avantaj sağlar ve standart eklentilerin çoğuyla uyumlu değildir.',
      ],
    },
    performance: {
      title: 'Raspberry Pi’de Performans ve CPU Yükünü İyileştirme',
      summary:
        'Yeni chunk’lar keşfedilirken CPU yükünün artması Raspberry Pi’de normaldir — birkaç ayar ile sunucu çok daha akıcı ve serin çalışır.',
      bullets: [
        'Vanilla yerine PaperMC kullanın: Standart Minecraft istemcileriyle uyumlu kalırken Raspberry Pi’de CPU yükünü 2–3 kat azaltır.',
        'Görüş ve simülasyon mesafesi: "view-distance = 8" ve "simulation-distance = 6" görsel farkı neredeyse hissettirmeden aktif chunk sayısını ~%60 azaltır.',
        'microSD kartı koruyun: "sync-chunk-writes = false" ayarı dünya kaydı sırasında oluşan microSD takılmalarını önler.',
        'CPU sıcaklığını izleyin: 80 °C üzerinde Raspberry Pi hız düşürür — aktif bir soğutucu sıcaklığı genelde 55 °C altında tutar.',
      ],
    },
    'multi-instance': {
      title: 'Aynı Anda Birden Fazla Sunucu ve RAM-Guard',
      summary:
        'Birden çok Minecraft dünyası oluşturabilir ve birkaçını farklı portlarda aynı anda çalıştırabilirsiniz.',
      bullets: [
        'Otomatik portlar: RedBerry boş portları otomatik atar (25565, 25566, 25567 …). Oyuncular "redberry.local:25566" veya "<Pi-IP>:25566" ile bağlanır.',
        'RAM-Guard: Bir sunucuyu başlatmadan önce RedBerry boş belleği ve Linux güvenlik tamponunu (varsayılan 512 MB, Ayarlardan değiştirilebilir) kontrol eder.',
        'Bellek yetersizse açılan pencere üzerinden çalışan başka bir sunucuyu hemen durdurabilirsiniz.',
      ],
    },
    network: {
      title: 'Arkadaşlarla Bağlanma (LAN ve İnternet)',
      summary:
        'Ev ağınızda "redberry.local:25565" veya Pi’nizin yerel IP adresi ek ayar olmadan doğrudan çalışır.',
      bullets: [
        'İnternet üzerinden oynama: Yönlendiricinizde (router) yalnızca Minecraft TCP portunuz için port yönlendirme tanımlayın (örn. 25565 → Raspberry Pi IP).',
        'Güvenlik kuralı: RedBerry yönetim panelinin 80 portunu asla doğrudan internete açmayın!',
        'Aynı ağı başka cihazlar paylaşıyorsa "Ayarlar ve Güncellemeler" bölümünden parola korumasını etkinleştirin.',
      ],
    },
    'java-backups': {
      title: 'Java Sürümleri (21 ve 25) ve Dünya Yedekleri',
      summary:
        'RedBerry doğru Java sürümünü otomatik yönetir ve her sunucu için yerleşik yedekleme sunar.',
      bullets: [
        'Otomatik Java 25: Minecraft 26.x için Java 25, 1.21.x için Java 21 gerekir. Pi’de Java 25 yoksa RedBerry ilk başlatmada Eclipse Temurin 25 (ARM64) sürümünü otomatik indirir.',
        'Yedekler: "Yedekler" sekmesinden istediğiniz zaman dünyanızın ve ayarların sıkıştırılmış .tar.gz arşivini oluşturabilirsiniz.',
        'Geri yükleme: Dünya dosyalarının tutarlı kalması için yedeği geri yüklemeden önce sunucuyu durdurun.',
      ],
    },
    'ota-auth': {
      title: 'Tek Tıkla Güncelleme (OTA) ve Unutulan Parola',
      summary:
        'RedBerry güncellemeleri için SD kartı yeniden yazmanız gerekmez — uygulama dosyaları ile dünyalarınız tamamen ayrıdır.',
      bullets: [
        'Güvenli güncellemeler: RedBerry ikili dosyaları /opt/redberry içinde, tüm dünyalar, ayarlar ve yedekler ise /var/lib/redberry içinde tutulur ve asla üzerine yazılmaz.',
        'Otomatik geri alma: Yeni sürüm yeniden başlatma sonrası sağlık kontrolünü geçemezse watchdog önceki sürümü otomatik geri yükler.',
        'Yönetici parolasını mı unuttunuz? Pi’ye SSH ile bağlanıp "sudo -u redberry /opt/redberry/redberry --data-dir /var/lib/redberry --reset-auth" komutunu çalıştırın.',
      ],
    },
  },
  commands: {
    'gamemode-creative': 'Bir oyuncuyu hemen Yaratıcı moda geçirir',
    'gamemode-survival': 'Çevrimiçi tüm oyuncuları Hayatta Kalma moduna geçirir',
    op: 'Bir oyuncuya operatör (yönetici) yetkisi verir',
    'whitelist-toggle': 'Beyaz listeyi canlı olarak açar veya kapatır',
    'whitelist-add': 'Bir oyuncuyu beyaz listeye canlı olarak ekler',
    'time-day': 'Dünya saatini sabah / gündüz yapar',
    'weather-clear': 'Yağmur veya fırtınayı anında temizler',
    difficulty: 'Sunucu çalışırken zorluk seviyesini değiştirir',
    'save-all': 'Dünyayı hemen diske zorla kaydeder',
  },
};
