import { SITE } from '../data/site';
import type { Translations } from './types';

export const ja: Translations = {
  meta: {
    tagline: 'Raspberry Pi向けオープンソースMinecraftサーバーソフトウェア',
    keywords:
      'Minecraft サーバー Raspberry Pi, Raspberry Pi 5 Minecraft サーバー, Raspberry Pi 4 Minecraft サーバー, PaperMC Purpur Leaf Fabric Vanilla Raspberry Pi, Java 21 Java 25 ARM64, セルフホスト Minecraft パネル, Raspberry Pi OS イメージ img.xz, RedBerry Minecraft',
    pages: {
      home: {
        title: 'ホーム',
        description:
          'RedBerryはRaspberry Pi 4・5を軽量なオープンソースMinecraftサーバーに変身させます。5種類のエンジン（PaperMC、Purpur、Leaf、Fabric、Vanilla）とJava 21/25自動切替に対応 — 書き込んで起動するだけですぐに遊べます。',
      },
      guide: {
        title: 'ステップ別セットアップガイド',
        description:
          '初心者向けのRedBerryセットアップガイド：Raspberry Pi ImagerでSDカードに書き込み、redberry.localを開き、最初のMinecraftサーバーを起動してワンクリックOTAアップデートを活用しましょう。',
      },
      hardware: {
        title: 'ハードウェアチェックリスト',
        description:
          'RedBerryでRaspberry Pi Minecraftサーバーを運用するためのおすすめハードウェア：Raspberry Pi 4/5、A2 microSDカード、公式電源アダプター、アクティブ冷却、ギガビットEthernet。',
      },
      download: {
        title: 'ダウンロード',
        description: `公式RedBerry Raspberry Piイメージ（${SITE.imageFilename}）をGitHub Releasesからダウンロード — SHA256チェックサムと変更履歴付き。`,
      },
    },
  },
  a11y: {
    skipToMain: 'メインコンテンツへスキップ',
    homeAriaLabel: 'RedBerry ホーム',
    primaryNav: 'メインナビゲーション',
    languageSwitcher: '言語の選択',
    themeSwitchToDark: 'ダークテーマに切り替え',
    themeSwitchToLight: 'ライトテーマに切り替え',
    themeLabelDark: 'ダーク',
    themeLabelLight: 'ライト',
    menuButton: 'メニュー',
    copyButton: 'コピー',
    copiedButton: 'コピー済み',
    copySuccess: 'コマンドをクリップボードにコピーしました。',
    copyError: 'コピーに失敗しました。手動でテキストを選択してコピーしてください。',
    heroStatsLabel: '主な特徴',
    previewLabel: 'RedBerryダッシュボードのプレビュー',
    osTabsLabel: 'Raspberry Pi Imager用のオペレーティングシステム',
  },
  nav: {
    home: 'ホーム',
    guide: 'セットアップ',
    hardware: 'ハードウェア',
    download: 'ダウンロード',
    github: 'GitHub',
  },
  footer: {
    brandHeading: `${SITE.name} — オープンソースMinecraft OS`,
    brandSummaryBeforeLicense:
      'Raspberry Pi 4 & 5向けの無料・軽量なMinecraftサーバーソフトウェア。',
    licenseName: 'MITライセンス',
    brandSummaryAfterLicense: 'のもとで公開されています。',
    docsHeading: 'ドキュメント',
    docLinks: {
      home: 'ホーム',
      guide: 'ステップ別セットアップガイド',
      hardware: 'ハードウェアチェックリスト',
      download: 'イメージをダウンロード',
    },
    communityHeading: 'オープンソース & コミュニティ',
    communityLinks: {
      github: 'GitHubリポジトリ',
      contributing: 'コントリビューションガイド',
      releases: 'リリース & 変更履歴',
      sponsors: 'プロジェクトを支援',
    },
    bottomLeft: 'RedBerryは100%オープンソース（MITライセンス）— サブスクリプションもペイウォールもありません。',
    bottomRight:
      'MinecraftはMojang ABの商標です。MojangおよびRaspberry Piとは公式な提携関係はありません。',
  },
  sponsor: {
    badge: '100% オープンソース · MITライセンス',
    heading: 'すべての人に無料で — オープンに開発',
    description:
      'RedBerryは完全オープンソース、広告なし、ペイウォールなしです。RedBerryが時間の節約やコミュニティのサーバー運営に役立っているなら、GitHubスターやプルリクエスト、または検証用機材・ホスティングのための任意のご支援でプロジェクトを応援できます。',
    contributeGithub: 'GitHubで貢献する',
    githubSponsors: 'GitHub Sponsors',
    supportKofi: 'Ko-fiで支援する',
    creatorSite: 'bitekenny.com',
  },
  home: {
    heroBadge: `オープンソース · MITライセンス · Raspberry Pi 4 & 5 · ${SITE.version}`,
    heroTitle: 'Raspberry Piを5分でMinecraftサーバーに。',
    heroLeadBeforeCode:
      'RedBerryはRaspberry Pi向けの軽量で完全無料のOSイメージです。SDカードに書き込んで電源を入れるだけで、ブラウザーから PaperMC、Purpur、Leaf、Fabric、Vanilla のワールドを ',
    heroLeadAfterCode: ' 上で簡単に管理できます。',
    ctaDownload: `イメージをダウンロード (${SITE.version})`,
    ctaGuide: 'ステップ別セットアップガイド',
    stats: [
      { value: '約20 MB', label: 'GoバックエンドのRAM使用量' },
      { value: '5種類のエンジン', label: 'Paper, Purpur, Leaf, Fabric, Vanilla' },
      { value: 'Java 21 & 25', label: 'ランタイム自動選択' },
      { value: 'EN / DE UI', label: 'WCAG 2.2 AA対応パネル' },
    ],
    preview: {
      cpuLabel: 'CPU負荷',
      ramLabel: '空きRAM',
      tempLabel: '温度',
      instance1Name: 'ファミリーサバイバル',
      instance1Meta: 'PaperMC 1.21.4 · ポート 25565 · 3.0 GB RAM',
      instance1Status: 'オンライン · 5/12',
      instance2Name: 'Fabric Modラボ',
      instance2Meta: 'Fabric 1.21.4 · ポート 25566 · 2.0 GB RAM',
      instance2Status: '停止中',
    },
    featuresHeading: 'Raspberry Piの性能を最大限に引き出す設計',
    featuresSubtitle:
      '重いWebスタックも、Dockerのオーバーヘッドも、ターミナル操作も不要。RedBerryはPiのハードウェア性能を余すことなく活用します。',
    features: [
      {
        num: '01',
        title: 'プラグ＆プレイ',
        codeBadge: '.img.xz',
        description:
          'すぐ書き込める64ビットRaspberry Piイメージ。Raspberry Pi Imagerで書き込むだけで、Java 21/25自動管理、mDNS（redberry.local）、サーバーデーモンがそのまま動作します。',
      },
      {
        num: '02',
        title: '約20 MB RAMのGoバックエンド',
        description:
          '単一の静的Goバイナリはメモリ消費が極めて少なく、アイドル時のCPU負荷もほぼゼロ。Minecraftワールドのために最大限のRAMを確保します。',
      },
      {
        num: '03',
        title: 'マルチインスタンス & RAM Guard',
        description:
          '複数のMinecraftサーバーを別々のポートで同時稼働可能。内蔵のRAM Guardがメモリ過剰割り当てを防ぎ、Piの安定稼働を守ります。',
      },
      {
        num: '04',
        title: '5エンジン対応 & Java 21/25自動切替',
        description:
          'PaperMC、Purpur、Leaf、Fabric、公式Vanillaをブラウザーから直接インストール。Minecraftのバージョンに合わせてJava 21またはJava 25を自動選択します。',
      },
      {
        num: '05',
        title: 'ワンクリックOTAアップデート',
        description:
          'Web UIからワンクリックでRedBerryを更新。アプリ本体（/opt/redberry）とワールドデータ（/var/lib/redberry）を厳密に分離し、SHA256検証と自動ロールバックを備えています。',
      },
      {
        num: '06',
        title: 'バイリンガルEN/DE & WCAG 2.2 AA',
        description:
          'Web管理パネルは英語・ドイツ語に対応し、高コントラストなライト＆ダークモード、完全なキーボード操作、PC・スマホ対応のレスポンシブ設計を備えています。',
      },
    ],
    quickstartHeading: '空のSDカードからプレイまで3ステップ',
    quickstartSubtitle: 'Linuxの知識も、ターミナルコマンドの入力も一切不要です。',
    quickstartSteps: [
      {
        num: '1',
        title: 'イメージを書き込む',
        description: `${SITE.imageFilename} をダウンロードし、公式のRaspberry Pi ImagerでmicroSDカードに書き込みます。`,
      },
      {
        num: '2',
        title: '接続して起動',
        description:
          'microSDカードを差し込み、EthernetケーブルとUSB-C電源を接続して、初回起動が完了するまで1〜2分待ちます。',
      },
      {
        num: '3',
        title: '作成してプレイ',
        description:
          'http://redberry.local を開き、5種類のエンジン（PaperMC、Purpur、Leaf、Fabric、Vanilla）から選んでEULAに同意し、Minecraftから接続します。',
      },
    ],
    quickstartCta: '詳しいステップ別ガイドを読む',
    hardwareHeading: '必要なもの：ハードウェアチェックリスト',
    hardwareSubtitle:
      'ワールド破損を防ぎ24時間安定稼働させるため、以下の5つのパーツをおすすめします。Pi 4とPi 5の比較はハードウェアページをご覧ください。',
    hardwareCta: 'ハードウェアチェックリストと推奨構成を見る',
  },
  hardware: {
    badge: '推奨ハードウェア · Raspberry Pi 4 & 5',
    heading: 'Minecraftサーバー用ハードウェアチェックリスト',
    lead: 'RedBerryは64ビット対応のRaspberry Pi 4またはRaspberry Pi 5で動作します。安定した電源、アクティブ冷却、高速なA2 microSDカードを組み合わせることで、24時間快適なサーバーを運用できます。',
    checklistHeading: '必須の5コンポーネント',
    disclosureStrong: '透明性に関する注記：',
    disclosureBeforeStar: ' ',
    disclosureAfterStar:
      ' マークの付いたリンクは推奨ハードウェアのアフィリエイトリンクですが、追加費用は一切かかりません。RedBerry自体は常に100%無料・オープンソースです。',
    comparisonHeading: 'プレイ人数に合うRaspberry Piはどれ？',
    comparisonSubtitleBefore:
      '最新のMinecraft（1.21+）でPaperMC・Purpur・Leafを標準的な描画距離（',
    comparisonSubtitleBetween: '〜',
    comparisonSubtitleAfter: '）で運用する場合の目安です。',
    tableCaption: 'RedBerry対応Raspberry Piモデルの性能比較',
    tableHeaders: {
      model: 'モデル',
      players: '推奨人数',
      instances: '同時インスタンス数',
      power: '標準消費電力',
      summary: '特徴',
    },
    comparisonRows: [
      {
        model: 'Raspberry Pi 4 (4 GB)',
        players: '4〜8人',
        instances: '1インスタンス（最大約2.8 GB RAM）',
        power: '約4〜6 W',
        summary: '少人数の友人グループに最適な入門構成',
      },
      {
        model: 'Raspberry Pi 4 (8 GB)',
        players: '6〜12人',
        instances: '1〜2インスタンス',
        power: '約5〜7 W',
        summary: 'バックアップや2つ目のワールドに余裕あり',
      },
      {
        model: 'Raspberry Pi 5 (4 GB)',
        players: '6〜12人',
        instances: '1インスタンス（最大約2.8 GB RAM）',
        power: '約5〜9 W',
        summary: 'チャンク生成とワールド保存が大幅に高速',
      },
      {
        model: 'Raspberry Pi 5 (8 GB)',
        players: '10〜20人以上',
        instances: '2〜3インスタンス同時稼働',
        power: '約6〜10 W',
        summary: '最も快適でバランスの取れたベストチョイス',
      },
    ],
    ctaDownload: 'RedBerryイメージをダウンロード',
    ctaGuide: 'セットアップガイドへ進む',
    items: [
      {
        id: 'raspberry-pi',
        title: 'Raspberry Pi 5 (8 GB) または Pi 4 (4〜8 GB)',
        category: '推奨ハードウェア',
        badge: '本体ボード',
        summary:
          '8 GB RAMのRaspberry Pi 5は最高のチャンク生成性能を発揮し、複数のMinecraftインスタンスを同時稼働できます。少人数であればRaspberry Pi 4（4 GBまたは8 GB）でも快適に動作します。',
        specs: [
          '4 GB RAM：4〜8人規模のサーバー1台に最適',
          '8 GB RAM：8〜20人以上やマルチインスタンス運用に最適',
          '64ビットARMv8 CPU（Raspberry Pi 4 & Pi 5公式対応）',
        ],
        affiliateLabel: 'Raspberry Pi 5 (8 GB) を見る *',
      },
      {
        id: 'microsd',
        title: 'microSDカード（32 GB以上・A2規格）',
        category: '推奨ハードウェア',
        badge: 'ストレージ',
        summary:
          'Minecraftはチャンクやバックアップを頻繁に書き込みます。A2規格の高速カード（SanDisk ExtremeやSamsung PRO Plusなど）を使うと保存時のラグを防ぎ、耐久性も大幅に向上します。',
        specs: [
          '最低32 GB（頻繁にバックアップする場合は64 GB以上を推奨）',
          'アプリケーションパフォーマンスクラス A2 & UHS-I U3 / V30',
          'ワールドを守る高耐久な信頼ブランド製品',
        ],
        affiliateLabel: 'SanDisk Extreme 64 GB A2 を見る *',
      },
      {
        id: 'power-supply',
        title: '公式USB-C電源アダプター（Pi 5用27 W / Pi 4用15 W）',
        category: '推奨ハードウェア',
        badge: '電源',
        summary:
          'スマホ用充電器は高負荷時に電圧降下を起こしがちです。公式のRaspberry Pi電源を使うことで、予期せぬ再起動やワールド破損を防げます。',
        specs: [
          'Raspberry Pi 5：公式 27 W USB-C PD電源（5 V / 5 A）',
          'Raspberry Pi 4：公式 15 W USB-C電源（5.1 V / 3 A）',
          '24時間365日の連続稼働を想定した安定設計',
        ],
        affiliateLabel: 'Pi 5 スターターキット（電源・クーラー付属）を見る *',
      },
      {
        id: 'cooling',
        title: 'アクティブ冷却 & ケース（Active Cooler）',
        category: '推奨ハードウェア',
        badge: '冷却',
        summary:
          '新規チャンク生成時はCPUに大きな負荷がかかります。アクティブ冷却によりサーマルスロットリングを防ぎ、安定した20 TPSを維持できます。',
        specs: [
          'Pi 5：公式Raspberry Pi Active Coolerまたは通気性の高いケース',
          'Pi 4：アルミヒートシンクケースまたはファン付きケース',
          'RedBerryはダッシュボード上でCPU温度をリアルタイム表示',
        ],
        affiliateLabel: 'Pi 5 4 GB キット（ケース・クーラー付属）を見る *',
      },
      {
        id: 'ethernet',
        title: 'ギガビットEthernetケーブル（Cat 6）',
        category: '推奨ハードウェア',
        badge: 'ネットワーク',
        summary:
          'ルーターへ有線接続することで、最低限のPing、パケットロスゼロ、そしてWi-Fi設定不要で http://redberry.local へ即アクセスできます。',
        specs: [
          'Cat 6またはCat 6a LANケーブル（ルーターまでの距離に応じて1〜3m）',
          'プラグ＆プレイ：初回起動時からDHCP + mDNSが自動動作',
          '全プレイヤーにとってWi-Fiより安定した低遅延接続',
        ],
        affiliateLabel: 'ネットワークの注意点を読む',
      },
    ],
  },
  guide: {
    badge: '所要時間：約5〜10分 · Linuxの知識は不要',
    heading: 'ステップ別セットアップガイド',
    lead: '空のmicroSDカードからRaspberry Pi 4・5上でMinecraftサーバーが稼働するまでを6つの簡単なステップで解説します。',
    stepsHeading: '6ステップでセットアップ',
    step1: {
      titleBeforeCode: 'RedBerryイメージ（',
      titleAfterCode: '）をダウンロード',
      bodyBeforeLink: `最新のRedBerryイメージファイル ${SITE.imageFilename} を`,
      bodyLinkText: 'ダウンロードページ',
      bodyAfterLink: 'またはGitHub Releasesから直接ダウンロードします。',
      calloutTitle: 'ヒント：アーカイブは解凍不要です',
      calloutBodyBeforeStrong: '.img.xz ファイルを事前に解凍する必要は',
      calloutStrong: 'ありません',
      calloutBodyAfterStrong:
        '。Raspberry Pi Imagerは圧縮された .img.xz イメージをそのまま読み込めます。',
      btnDownload: 'ダウンロードページへ',
      btnImager: 'Raspberry Pi Imagerをダウンロード',
    },
    step2: {
      title: 'Raspberry Pi ImagerでmicroSDカードに書き込む',
      introBeforeStrong:
        'microSDカード（32 GB以上）をPCに挿入し、公式の ',
      introStrong: 'Raspberry Pi Imager',
      introAfterStrong: ' を起動します。お使いのOSを選択してください：',
      tabs: {
        windows: 'Windows',
        macos: 'macOS',
        linux: 'Linux',
      },
      windowsSteps: [
        'ダウンロードしたRaspberry Pi Imagerの .exe インストーラーを実行してアプリを起動します。',
        '「Raspberry Piデバイス」で Raspberry Pi 5 または Raspberry Pi 4 を選択します。',
        '「OSを選ぶ」をクリックし、一番下までスクロールして「カスタムイメージを使う」を選びます。',
        `ダウンロードフォルダから ${SITE.imageFilename} を選択します。`,
        '「ストレージを選ぶ」をクリックし、microSDカードを選択します（カード内の既存データはすべて消去されます）。',
        '「次へ」をクリックします。OSのカスタマイズ設定を適用するか聞かれたら「いいえ」を選択してください（RedBerryは事前設定済みです）。',
        '書き込みと検証が完了したら、カードを安全に取り外します。',
      ],
      macosSteps: [
        'Raspberry Pi Imagerの .dmg を開き、アプリを「アプリケーション」フォルダへドラッグして起動します。',
        'お使いのRaspberry Piモデル（Pi 5 または Pi 4）を選択します。',
        `「OSを選ぶ」→ 一番下までスクロール →「カスタムイメージを使う」で ${SITE.imageFilename} を選択します。`,
        '「ストレージを選ぶ」をクリックしてmicroSDカードを選択します。',
        '「次へ」をクリックし、OSカスタマイズは「いいえ」を選択します（手動SSH設定は不要です）。',
        'ディスク書き込み許可のためmacOS管理者パスワードを求められたら入力します。',
        '書き込みが完了するとmacOSが自動的にカードをアンマウントするので取り外せます。',
      ],
      linuxSteps: [
        'パッケージマネージャー（例：sudo apt install rpi-imager または Flatpak）でRaspberry Pi Imagerをインストールし、rpi-imager を起動します。',
        'お使いのRaspberry Piモデル（Pi 5 または Pi 4）を選択します。',
        `「OSを選ぶ」→「カスタムイメージを使う」→ ${SITE.imageFilename} を選択します。`,
        '「ストレージを選ぶ」でmicroSDカードを選択します。',
        '「次へ」をクリックし、OSカスタマイズは「いいえ」を選びます（ネットワーク、mDNS、サービスは自動設定されます）。',
        '検証が完了したらmicroSDカードを取り外します。',
      ],
      calloutTitle: '手動SSH設定は不要',
      calloutBody:
        'Raspberry Pi ImagerでSSHを有効にしたりLinuxユーザーを作成したりする必要はありません。RedBerryはWebダッシュボードを備えた独立サーバーアプライアンスとして直接起動します。',
    },
    step3: {
      title: 'SDカードを挿入し、ケーブルを接続して1〜2分待つ',
      items: [
        '書き込み済みのmicroSDカードをRaspberry Piに挿入します。',
        'EthernetケーブルでRaspberry Piをルーターまたはネットワークスイッチに接続します。',
        '最後に公式USB-C電源アダプターを接続します。Piは自動的に起動します。',
        '初回起動時は1〜2分ほど待ちます。RedBerryが自動的にファイルシステムをmicroSDの全容量へ拡張し、サービスを開始します。',
      ],
    },
    step4: {
      titleBeforeCode: 'ブラウザーで ',
      titleAfterCode: ' を開く',
      intro:
        '同じホームネットワークに接続されたPC、スマートフォン、タブレットのブラウザーで以下のアドレスにアクセスします：',
      codeHeader: 'ローカルネットワークのWebアドレス',
      noPasswordBeforeStrong:
        '初回導入をスムーズにするため、RedBerryはローカルネットワーク上で',
      noPasswordStrong: 'パスワード入力なし',
      noPasswordAfterStrong:
        'で起動します。すぐに英語・ドイツ語対応（EN/DE）の管理ダッシュボードが開きます。',
      calloutTitleBeforeCode: '',
      calloutTitleAfterCode: ' が開かない場合',
      calloutBodyBeforeCode1: 'ルーターの管理画面を開き、接続済みデバイス一覧から ',
      calloutBodyBetween:
        ' という名前のデバイスを探して、そのIPアドレスをブラウザーに入力してください（例：',
      calloutBodyAfterCode2: '）。',
    },
    step5: {
      title: '最初のMinecraftインスタンスを作成して起動・参加',
      items: [
        'RedBerryダッシュボードで「Create New Instance」をクリックします。',
        'サーバー名（例：Survival World）を入力し、エンジン（PaperMC、Purpur、Leaf、Fabric、Vanilla）を選びます。',
        'Minecraftのバージョンと割り当てRAMを選択します。RedBerryが自動でJava 21またはJava 25を選び、RAM Guardが安全な上限を提案します。',
        'Mojang Minecraft EULAへの同意チェックを入れて「Create」をクリックします。',
        '「Start」をクリックします。サーバーJARのダウンロードとワールド生成が自動で行われます（初回起動は1〜3分かかります）。',
        'Minecraft Java Editionを起動 → マルチプレイ → サーバーを追加 で、サーバーアドレスに redberry.local:25565（または PiのIP:25565）を入力します。',
      ],
    },
    step6: {
      title: '任意：パスワード保護の有効化 & ワンクリックOTAアップデート',
      intro:
        'ワールドが稼働したら、セキュリティ設定やソフトウェア更新もすべてブラウザーから管理できます：',
      authStrong: '管理者ログインを有効にする：',
      authBody:
        ' ネットワーク内でダッシュボードへのアクセスを制限したい場合は、System → Security からユーザー名とパスワード（Argon2idでハッシュ化）を設定できます。',
      otaStrong: 'ワンクリックOTAアップデート：',
      otaBody:
        ' System → Updates から最新リリースを確認し、ワンクリックで自動更新できます。ワールド・バックアップ・設定は /var/lib/redberry に厳密分離され、アプリ本体（/opt/redberry）とは別管理。ヘルスチェック失敗時の自動ロールバックにも対応します。',
    },
    faqHeading: 'よくある質問（FAQ）',
    faqSubtitle: 'アップデート、ネットワーク、複数インスタンス、フレンドとのマルチプレイに関する回答。',
    faqs: [
      {
        question: 'ワンクリックアップデートでMinecraftのワールドは本当に消えませんか？',
        answer:
          'はい、消えません。RedBerryはアプリ本体（/opt/redberry）とユーザーデータ（/var/lib/redberry）を厳密に分離しています。OTAアップデート中は稼働中サーバーを安全に保存し、バイナリをアトミックに置き換えた後、ヘルスチェックで新バージョンを検証します。問題があれば自動的に旧バージョンへロールバックします。',
      },
      {
        question: 'redberry.local が解決できない場合、PiのIPアドレスはどう調べますか？',
        answer:
          '一部のルーターやネットワーク環境ではmDNS（.local）が自動転送されないことがあります。ルーターの管理画面（通常 192.168.1.1 や 192.168.0.1）を開き、DHCPクライアント一覧からホスト名 redberry を探してください。そのIPv4アドレスをブラウザーとMinecraftの両方でそのまま使えます。',
      },
      {
        question: '複数のMinecraftサーバーを同時に実行できますか？',
        answer:
          'はい！各インスタンスは個別のポート（25565、25566、25567など）で動作し、異なるエンジン（PaperMC、Purpur、Leaf、Fabric、Vanilla）を使い分けられます。起動前にはRAM Guardが空きメモリとシステム保護枠を確認するため、メモリ不足によるクラッシュを防ぎます。',
      },
      {
        question: '自宅ネットワーク外のフレンドはどうやって参加できますか？',
        answer:
          'デフォルトではRedBerryはローカルネットワーク内からのみアクセス可能です。インターネット経由でフレンドを招待するには、ルーターでTCPポート25565をRaspberry PiのIPへポート開放するか、より安全なWireGuardなどのVPNトンネルをご利用ください。管理パネルのポート80は絶対にインターネットへ直接公開しないでください。',
      },
      {
        question: 'Ethernetの代わりにWi-FiでRedBerryを使えますか？',
        answer:
          '最小Pingとパケットロス防止のため有線Ethernetを強く推奨します。それでもWi-Fiを使いたい場合は、書き込み前にRaspberry Pi ImagerのOSカスタマイズ画面でWi-Fi設定のみ入力して書き込んでください。',
      },
    ],
  },
  download: {
    badgePrefix: '最新リリース · ',
    heading: 'RedBerryをダウンロード',
    lead: 'Raspberry Pi 4およびRaspberry Pi 5向けの64ビットSDカードイメージ。GitHub Releasesで直接配布 — 無料・広告なし・オープンソース。',
    cardBadge: '推奨ダウンロード · ARM64',
    cardDescription:
      'Raspberry Pi OS Lite（64ビット）、Java 21 & 25自動ランタイム、mDNS（redberry.local）、軽量Goバックエンド、WCAG 2.2 AA準拠のEN/DEバイリンガルWebダッシュボードを収録。',
    meta: {
      versionLabel: 'バージョン：',
      archLabel: 'アーキテクチャ：',
      archValue: '64ビット ARM64（Pi 4 & Pi 5）',
      formatLabel: '形式：',
      formatAfterCode: '（Raspberry Pi Imagerでそのまま書き込み可能）',
      licenseLabel: 'ライセンス：',
      licenseValue: 'MIT（オープンソース）',
    },
    btnDownloadPrefix: 'GitHub Releasesから ',
    btnDownloadSuffix: ' をダウンロード',
    btnGuide: 'セットアップガイドを読む',
    otaCalloutTitle: 'すでにRedBerryをお使いですか？',
    otaCalloutBeforeStrong: 'SDカードを書き直す必要は',
    otaCalloutStrong: 'ありません',
    otaCalloutAfterStrong:
      '！http://redberry.local を開き、System → Updates からワンクリックOTAアップデーターで更新してください。/var/lib/redberry 内のすべてのワールドは保持されます。',
    shaHeading: '整合性の検証（SHA256チェックサム）',
    shaIntroBeforeCode: 'すべてのGitHub Releaseには ',
    shaIntroAfterCode:
      ' ファイルが付属しており、書き込み前にダウンロードの完全性と改ざんの有無を確認できます：',
    shaWindows: 'Windows (PowerShell)',
    shaMacos: 'macOS (ターミナル)',
    shaLinux: 'Linux (ターミナル)',
    changelogHeading: '変更履歴 & OTAアップデート',
    changelogBadgeSuffix: ' · 最新リリース',
    changelogItems: [
      '5種類のMinecraftサーバーエンジンをUIから直接サポート：PaperMC、Purpur、Leaf、Fabric、Vanilla。',
      '選択したMinecraftバージョンに応じたJava 21 / Java 25ランタイムの自動選択。',
      'ライト＆ダークモードを備えたWCAG 2.2 AA準拠の英語・ドイツ語（EN/DE）管理パネル。',
      'SQLite、ライブテレメトリ（CPU・RAM・温度）、WebSocketコンソール、RAM Guardを備えた軽量Goバックエンド（約20 MB RAM）。',
      '完全なserver.propertiesエディター、whitelist/ops/bans管理、スケジュールバックアップ、任意のArgon2id認証。',
      'SHA256検証と自動ロールバックを備えたデータ保護型のワンクリックOTAアップデーター。',
    ],
    btnAllReleases: 'GitHubですべてのリリースノートを見る',
  },
};
