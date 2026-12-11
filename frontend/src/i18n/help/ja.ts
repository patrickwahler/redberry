import type { HelpContent } from './types';

export const helpJa: HelpContent = {
  articles: {
    gamemode: {
      title: 'サバイバルからクリエイティブへ切り替える（およびその逆）',
      summary:
        'Minecraft では、サーバー設定の「gamemode」を変更してもデフォルトでは新規参加プレイヤーにのみ適用されます。既に参加済みのプレイヤーは保存されたモードを維持します。',
      bullets: [
        '稼働中に即座に変更（再起動不要）：「コンソール & ステータス」タブで「gamemode creative <プレイヤー名>」（オンライン全員なら「gamemode creative @a」）を実行します。',
        '参加時に全員へ常時適用：「サーバー設定」で「gamemode」を「creative」にし、さらに「force-gamemode」を有効にして保存・再起動します。',
        'ゲーム内チャットで切り替え：「プレイヤー & リスト → オペレーター (ops)」に自分を追加すると、チャットから「/gamemode creative」や「/gamemode survival」が使えます。',
      ],
    },
    'whitelist-ops': {
      title: 'ホワイトリスト、オペレーター (OP)、BAN の管理',
      summary:
        '新しい RedBerry インスタンスは、家庭内ネットワークの友達がすぐ参加できるよう初期状態ではホワイトリスト無効で作成されます。',
      bullets: [
        'ホワイトリストをライブ切替：「プレイヤー & リスト → ホワイトリスト」上部の「ホワイトリストを有効化」チェックボックスを使用します。稼働中なら再起動なしで即反映されます。',
        'オペレーター (OP)：レベル 4 はすべての管理者権限（/stop や /op を含む）を付与します。/gamemode、/tp、/give にはレベル 2 で十分です。',
        'BAN 済みプレイヤー & IP：banned-players.json および banned-ips.json に保存されます。ライブコンソールで「ban <プレイヤー>」「pardon <プレイヤー>」も実行できます。',
      ],
    },
    'seed-reset': {
      title: 'ワールドシードの変更または新しいワールドの再生成',
      summary:
        'Minecraft は新しいワールドフォルダを最初に生成するときにのみシード値 (level-seed) を読み込みます。',
      bullets: [
        '新しいシードを適用したりワールドを作り直すには：「サーバー設定」で希望の「level-seed」を入力し、「level-name」を「world」から例「world2」に変更します。',
        '保存してサーバーを再起動すると、そのフォルダに新しいワールドが生成されます。',
        '以前のワールドフォルダはディスク上に残るため、いつでも元に戻せます。',
      ],
    },
    'engines-bedrock': {
      title: 'Raspberry Pi に最適なサーバーエンジンは？（Bedrock / GeyserMC 対応含む）',
      summary:
        'Raspberry Pi では低 RAM 消費とシングルスレッド効率が重要です。Paper、Purpur、Leaf、Fabric が最適です。',
      bullets: [
        'PaperMC、Purpur、Leaf：ほとんどの Raspberry Pi サーバーに最適。RAM・CPU 消費が少なく、通常の Vanilla クライアントと 100% 互換でプラグインにも対応します。',
        'Fabric：Lithium や FerriteCore などの軽量なサーバー側パフォーマンス Mod に最適。大規模な Forge/NeoForge Mod パックは Raspberry Pi のメモリを超過しがちです。',
        'Bedrock プレイヤー（ゲーム機・スマホ・タブレット）：Paper または Purpur サーバーに GeyserMC（＋Floodgate）プラグインを導入すれば Bedrock と Java で一緒に遊べます。',
        'Raspberry Pi で Folia を標準にしない理由：Folia は 16 コア以上の大型サーバー向けであり、多くの標準プラグインと互換性がありません。',
      ],
    },
    performance: {
      title: 'Raspberry Pi でのパフォーマンスと CPU 負荷の最適化',
      summary:
        '新しいチャンクの探索中に CPU 負荷が高くなるのは Raspberry Pi では自然な動作ですが、いくつかの設定で大幅に快適かつ低温に保てます。',
      bullets: [
        'Vanilla より PaperMC を選択：標準の Minecraft クライアントで遊べるまま、Raspberry Pi の CPU 負荷を 2〜3 分の 1 に抑えられます。',
        '描画距離とシミュレーション距離：「view-distance = 8」「simulation-distance = 6」にすると見た目の差を抑えつつ処理チャンク数を約 60% 削減できます。',
        'microSD カードを保護：「sync-chunk-writes = false」でワールド保存時の I/O 引っかかりを防ぎます。',
        'CPU 温度に注意：80 °C を超えるとサーマルスロットリングが発生します。アクティブクーラーなら通常 55 °C 以下を維持できます。',
      ],
    },
    'multi-instance': {
      title: '複数インスタンスの同時運用と RAM-Guard',
      summary:
        '複数の Minecraft ワールドを作成し、異なるポートで同時に複数稼働させることができます。',
      bullets: [
        '自動ポート割り当て：RedBerry が空きポート（25565, 25566, 25567 …）を自動で割り当てます。「redberry.local:25566」や「<PiのIP>:25566」で接続できます。',
        'RAM-Guard：インスタンス起動前に空きメモリと Linux 用安全バッファ（既定 512 MB、設定で変更可能）を確認します。',
        'メモリ不足時はダイアログが表示され、稼働中の別インスタンスをその場で停止できます。',
      ],
    },
    network: {
      title: '友達と接続する（LAN とインターネット）',
      summary:
        '家庭内ネットワークでは「redberry.local:25565」または Raspberry Pi のローカル IP ですぐに接続できます。',
      bullets: [
        'インターネット経由で遊ぶ：ルーターで Minecraft 用 TCP ポートのみポート開放してください（例：25565 → Raspberry Pi の IP）。',
        'セキュリティ上の注意：RedBerry 管理画面のポート 80 を直接インターネットへ公開しないでください。',
        '信頼できない端末が同じネットワークにある場合は、「設定 & アップデート」でパスワード保護を有効にしてください。',
      ],
    },
    'java-backups': {
      title: 'Java バージョン (21 & 25) とワールドバックアップ',
      summary:
        'RedBerry は適切な Java ランタイムを自動管理し、インスタンスごとのバックアップ機能を備えています。',
      bullets: [
        'Java 25 自動取得：Minecraft 26.x には Java 25、1.21.x には Java 21 が必要です。Pi に Java 25 がない場合、初回起動時に Eclipse Temurin 25 (ARM64) を自動ダウンロードします。',
        'バックアップ：「バックアップ」タブからいつでもワールドと設定の圧縮アーカイブ (.tar.gz) を作成できます。',
        '復元：ファイル破損を防ぐため、バックアップを復元する前に必ずインスタンスを停止してください。',
      ],
    },
    'ota-auth': {
      title: 'ワンクリックアップデート (OTA) とパスワードを忘れた場合',
      summary:
        'RedBerry のアップデートで SD カードを焼き直す必要はありません。アプリ本体とユーザーデータは厳密に分離されています。',
      bullets: [
        '安全なアップデート：RedBerry 本体バイナリは /opt/redberry にあり、ワールド・設定・バックアップは /var/lib/redberry に保存され上書きされません。',
        '自動ロールバック：再起動後のヘルスチェックに失敗した場合、ウォッチドッグが自動的に旧バージョンへ戻します。',
        '管理者パスワードを忘れた場合：Pi に SSH 接続し「sudo -u redberry /opt/redberry/redberry --data-dir /var/lib/redberry --reset-auth」を実行してください。',
      ],
    },
  },
  commands: {
    'gamemode-creative': 'プレイヤーを即座にクリエイティブモードへ変更',
    'gamemode-survival': 'オンラインの全プレイヤーをサバイバルモードへ変更',
    op: 'プレイヤーにオペレーター（管理者）権限を付与',
    'whitelist-toggle': 'ホワイトリストをライブで有効化・無効化',
    'whitelist-add': 'プレイヤーをホワイトリストにライブ追加',
    'time-day': 'ワールドの時間を朝・昼に設定',
    'weather-clear': '雨や雷雨を即座に晴れにする',
    difficulty: 'サーバー稼働中に難易度を変更',
    'save-all': 'ワールドを即座にディスクへ強制保存',
  },
};
