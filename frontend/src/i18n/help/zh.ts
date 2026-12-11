import type { HelpContent } from './types';

export const helpZh: HelpContent = {
  articles: {
    gamemode: {
      title: '将生存模式切换为创造模式（及反向切换）',
      summary:
        '在 Minecraft 中，修改服务器设置里的“gamemode”默认只影响新加入的玩家，已加入过的玩家会保留原本的游戏模式。',
      bullets: [
        '运行中立即生效（无需重启）：在“控制台与状态”选项卡执行“gamemode creative <玩家名>”（或对所有在线玩家执行“gamemode creative @a”）。',
        '对所有加入者永久生效：在“服务器设置”中将“gamemode”设为“creative”并同时启用“force-gamemode”，保存后重启服务器。',
        '在游戏聊天栏切换：在“玩家与名单 → 管理员 (ops)”中添加自己，即可在游戏内直接输入“/gamemode creative”或“/gamemode survival”。',
      ],
    },
    'whitelist-ops': {
      title: '管理白名单 (Whitelist)、管理员 (OP) 与封禁名单',
      summary:
        '新建的 RedBerry 实例默认关闭白名单，方便局域网内的朋友立即加入。',
      bullets: [
        '实时开关白名单：在“玩家与名单 → 白名单”顶部勾选或取消“启用白名单”。服务器运行时会立即生效，无需重启。',
        '管理员 (OP)：4 级拥有完整管理员权限（包含 /stop 和 /op）；2 级即可使用 /gamemode、/tp 和 /give。',
        '封禁玩家与 IP：保存在 banned-players.json 和 banned-ips.json 中，也可以直接在实时控制台执行“ban <玩家>”或“pardon <玩家>”。',
      ],
    },
    'seed-reset': {
      title: '更改世界种子 (Seed) 或重新生成新世界',
      summary:
        'Minecraft 仅在首次创建新的世界文件夹时读取种子 (level-seed)。',
      bullets: [
        '应用新种子或重开世界：在“服务器设置”中填写所需的“level-seed”，并将“level-name”从“world”改为例如“world2”。',
        '保存并重启服务器 — Minecraft 会在新文件夹中立即生成一个全新的世界。',
        '原有的旧世界文件夹会完整保留在磁盘上，随时可以切回。',
      ],
    },
    'engines-bedrock': {
      title: 'Raspberry Pi 适合哪种服务端核心？（含基岩版 / GeyserMC）',
      summary:
        '在 Raspberry Pi 上，低内存占用和单核效率最为关键 — Paper、Purpur、Leaf 和 Fabric 是最佳选择。',
      bullets: [
        'PaperMC、Purpur 与 Leaf：几乎所有 Raspberry Pi 服务器的首选。内存和 CPU 占用低，100% 兼容原版客户端并支持插件。',
        'Fabric：适合搭配轻量服务端性能优化模组（如 Lithium、FerriteCore）。大型 Forge/NeoForge 整合包通常会超出 Raspberry Pi 的内存。',
        '基岩版玩家（主机、手机、平板）：使用 Paper 或 Purpur 服务端并安装 GeyserMC（及 Floodgate）插件，即可让基岩版与 Java 版玩家联机。',
        '为什么 Raspberry Pi 不默认用 Folia？Folia 仅在 16 核及以上的大型主机上才有优势，且与大多数标准插件不兼容。',
      ],
    },
    performance: {
      title: '优化 Raspberry Pi 上的性能与 CPU 负载',
      summary:
        '探索新区块时 CPU 负载升高在 Raspberry Pi 上属于正常现象 — 只需几项调整就能让服务器运行更流畅、温度更低。',
      bullets: [
        '优先使用 PaperMC 而非 Vanilla：兼容原版客户端的同时，通常可将 Raspberry Pi 上的 CPU 占用降低 2–3 倍。',
        '视距与模拟距离：将“view-distance = 8”和“simulation-distance = 6”可减少约 60% 的活跃区块，视觉差异极小。',
        '保护 microSD 卡：设置“sync-chunk-writes = false”可避免保存世界时出现 microSD I/O 卡顿。',
        '留意 CPU 温度：超过 80 °C 时 Raspberry Pi 会降频，配备主动散热器通常可将温度控制在 55 °C 以下。',
      ],
    },
    'multi-instance': {
      title: '多实例同时运行与 RAM-Guard 内存保护',
      summary:
        '你可以创建多个 Minecraft 世界，并在不同端口上同时运行其中多个实例。',
      bullets: [
        '自动分配端口：RedBerry 会自动分配空闲端口（25565、25566、25567 …），玩家通过“redberry.local:25566”或“<Pi-IP>:25566”连接。',
        'RAM-Guard：启动实例前，RedBerry 会检查可用内存以及为 Linux 预留的安全缓冲（默认 512 MB，可在设置中调整）。',
        '内存不足时会弹出对话框，方便你直接停止另一个正在运行的实例。',
      ],
    },
    network: {
      title: '与朋友联机（局域网与互联网）',
      summary:
        '在家庭网络中，“redberry.local:25565”或 Raspberry Pi 的局域网 IP 开箱即用。',
      bullets: [
        '通过互联网联机：在路由器中仅针对你的 Minecraft TCP 端口设置端口转发（例如 25565 → Raspberry Pi IP）。',
        '安全原则：切勿将 RedBerry 管理面板的 80 端口直接暴露到公网！',
        '如果同一网络下有其他不可信设备，请在“设置与更新”中启用密码保护。',
      ],
    },
    'java-backups': {
      title: 'Java 版本 (21 与 25) 及世界备份',
      summary:
        'RedBerry 会自动匹配正确的 Java 运行环境，并为每个实例提供内置备份功能。',
      bullets: [
        '自动获取 Java 25：Minecraft 26.x 需要 Java 25，而 1.21.x 运行在 Java 21 上。若 Pi 缺少 Java 25，RedBerry 会在首次启动时自动下载 Eclipse Temurin 25 (ARM64)。',
        '备份：随时在“备份”选项卡中创建包含世界和配置文件的 .tar.gz 压缩归档。',
        '恢复：恢复备份前请先停止实例，以确保世界文件完整一致。',
      ],
    },
    'ota-auth': {
      title: '一键更新 (OTA) 与忘记密码',
      summary:
        '更新 RedBerry 无需重刷 SD 卡 — 程序文件与你的世界数据严格分离。',
      bullets: [
        '安全更新：RedBerry 程序位于 /opt/redberry，而所有世界、配置和备份均保存在 /var/lib/redberry，更新时绝不会被覆盖。',
        '自动回滚：如果新版本重启后健康检查失败，看门狗会自动恢复旧版本。',
        '忘记管理员密码？通过 SSH 登录 Pi 并执行“sudo -u redberry /opt/redberry/redberry --data-dir /var/lib/redberry --reset-auth”。',
      ],
    },
  },
  commands: {
    'gamemode-creative': '立即将指定玩家切换为创造模式',
    'gamemode-survival': '将所有在线玩家切换为生存模式',
    op: '授予玩家管理员 (OP) 权限',
    'whitelist-toggle': '实时启用或禁用白名单',
    'whitelist-add': '实时将玩家添加到白名单',
    'time-day': '将世界时间设为清晨 / 白天',
    'weather-clear': '立即清除雨天或雷暴天气',
    difficulty: '在服务器运行期间更改游戏难度',
    'save-all': '立即将世界强制保存到磁盘',
  },
};
