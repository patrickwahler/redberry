import { SITE } from '../data/site';
import type { Translations } from './types';

export const zh: Translations = {
  meta: {
    tagline: '适用于 Raspberry Pi 的开源 Minecraft 服务器软件',
    keywords:
      'Minecraft 服务器 Raspberry Pi, 树莓派 5 Minecraft 服务器, 树莓派 4 Minecraft 服务器, PaperMC Purpur Leaf Fabric Vanilla 树莓派, Java 21 Java 25 ARM64, 自托管 Minecraft 面板, Raspberry Pi OS 镜像 img.xz, RedBerry Minecraft',
    pages: {
      home: {
        title: '首页',
        description:
          'RedBerry 让你的 Raspberry Pi 4 或 5 变身轻量级开源 Minecraft 服务器，内置 5 大服务端核心（PaperMC、Purpur、Leaf、Fabric、Vanilla）与 Java 21 & 25 自动切换——刷写、开机、畅玩。',
      },
      guide: {
        title: '分步安装指南',
        description:
          '新手友好的 RedBerry 安装指南：使用 Raspberry Pi Imager 刷写 SD 卡，打开 redberry.local，启动你的第一个 Minecraft 服务器并体验一键 OTA 更新。',
      },
      hardware: {
        title: '硬件清单',
        description:
          '运行 RedBerry 树莓派 Minecraft 服务器的推荐硬件：Raspberry Pi 4/5、A2 级 microSD 卡、官方电源、主动散热与千兆以太网。',
      },
      download: {
        title: '下载',
        description: `从 GitHub Releases 下载官方 RedBerry Raspberry Pi 镜像（${SITE.imageFilename}）——附带 SHA256 校验和与更新日志。`,
      },
    },
  },
  a11y: {
    skipToMain: '跳至主要内容',
    homeAriaLabel: 'RedBerry 首页',
    primaryNav: '主导航',
    languageSwitcher: '语言选择',
    themeSwitchToDark: '切换到深色主题',
    themeSwitchToLight: '切换到浅色主题',
    themeLabelDark: '深色',
    themeLabelLight: '浅色',
    menuButton: '菜单',
    copyButton: '复制',
    copiedButton: '已复制',
    copySuccess: '命令已复制到剪贴板。',
    copyError: '复制失败，请手动选中并复制文本。',
    heroStatsLabel: '核心亮点',
    previewLabel: 'RedBerry 控制面板示例界面',
    osTabsLabel: 'Raspberry Pi Imager 适用操作系统',
  },
  nav: {
    home: '首页',
    guide: '安装指南',
    hardware: '硬件清单',
    download: '下载',
    github: 'GitHub',
  },
  footer: {
    brandHeading: `${SITE.name} — 开源 Minecraft 服务器系统`,
    brandSummaryBeforeLicense:
      '适用于 Raspberry Pi 4 与 5 的免费轻量 Minecraft 服务器软件。基于 ',
    licenseName: 'MIT 许可证',
    brandSummaryAfterLicense: ' 开源发布。',
    docsHeading: '文档',
    docLinks: {
      home: '首页',
      guide: '分步安装指南',
      hardware: '硬件清单',
      download: '下载镜像',
    },
    communityHeading: '开源与社区',
    communityLinks: {
      github: 'GitHub 仓库',
      contributing: '贡献指南',
      releases: '版本发布与更新日志',
      sponsors: '赞助项目',
    },
    bottomLeft: 'RedBerry 100% 开源（MIT 许可证）——无订阅、无付费墙。',
    bottomRight:
      'Minecraft 是 Mojang AB 的商标。本项目与 Mojang 或 Raspberry Pi 无官方关联。',
  },
  sponsor: {
    badge: '100% 开源 · MIT 许可证',
    heading: '人人免费——公开透明开发',
    description:
      'RedBerry 完全开源、无广告、无付费墙。如果 RedBerry 帮你节省了时间或支撑着你的玩家社区，欢迎通过 GitHub Star、提交 Pull Request，或自愿赞助测试硬件与托管费用来支持项目。',
    contributeGithub: '在 GitHub 上参与贡献',
    githubSponsors: 'GitHub Sponsors',
    supportKofi: '通过 Ko-fi 支持',
    creatorSite: 'bitekenny.com',
  },
  home: {
    heroBadge: `开源 · MIT 许可证 · Raspberry Pi 4 & 5 · ${SITE.version}`,
    heroTitle: '5 分钟把你的 Raspberry Pi 变成 Minecraft 服务器。',
    heroLeadBeforeCode:
      'RedBerry 是一款轻量、完全免费的树莓派系统镜像。刷写 SD 卡并插电启动后，即可直接在浏览器中访问 ',
    heroLeadAfterCode: ' 管理 PaperMC、Purpur、Leaf、Fabric 或 Vanilla 世界。',
    ctaDownload: `下载镜像 (${SITE.version})`,
    ctaGuide: '分步安装指南',
    stats: [
      { value: '约 20 MB', label: 'Go 后端内存占用' },
      { value: '5 种核心', label: 'Paper, Purpur, Leaf, Fabric, Vanilla' },
      { value: 'Java 21 & 25', label: '自动匹配运行环境' },
      { value: 'EN / DE 界面', label: '符合 WCAG 2.2 AA 的双语面板' },
    ],
    preview: {
      cpuLabel: 'CPU 负载',
      ramLabel: '可用内存',
      tempLabel: '温度',
      instance1Name: '家庭生存服',
      instance1Meta: 'PaperMC 1.21.4 · 端口 25565 · 3.0 GB RAM',
      instance1Status: '在线 · 5/12',
      instance2Name: 'Fabric 模组实验室',
      instance2Meta: 'Fabric 1.21.4 · 端口 25566 · 2.0 GB RAM',
      instance2Status: '已停止',
    },
    featuresHeading: '专为 Raspberry Pi 极致性能而打造',
    featuresSubtitle:
      '没有臃肿的 Web 技术栈，没有 Docker 额外开销，也不需要敲终端命令：RedBerry 充分释放树莓派硬件潜能。',
    features: [
      {
        num: '01',
        title: '即插即用',
        codeBadge: '.img.xz',
        description:
          '开箱即刷的 64 位 Raspberry Pi 镜像。使用 Raspberry Pi Imager 写入即可——Java 21 & 25 自动配置、mDNS（redberry.local）和后台服务全部默认就绪。',
      },
      {
        num: '02',
        title: '仅占约 20 MB 内存的 Go 后端',
        description:
          '单一静态 Go 二进制文件占用极低内存、空闲时近乎零 CPU 消耗，把尽可能多的内存留给 Minecraft 世界。',
      },
      {
        num: '03',
        title: '多实例运行 & RAM Guard',
        description:
          '在不同端口同时运行多个 Minecraft 服务器。内置 RAM Guard 可防止内存超分配，确保树莓派长期稳定不崩溃。',
      },
      {
        num: '04',
        title: '5 大核心 & 自动 Java 21/25',
        description:
          '在浏览器中一键安装 PaperMC、Purpur、Leaf、Fabric 或官方 Vanilla。RedBerry 会根据所选 Minecraft 版本自动切换 Java 21 或 Java 25。',
      },
      {
        num: '05',
        title: '一键 OTA 在线更新',
        description:
          '直接在 Web 界面更新 RedBerry。程序文件（/opt/redberry）与世界数据（/var/lib/redberry）严格分离，支持 SHA256 校验与失败自动回滚。',
      },
      {
        num: '06',
        title: '英德双语 & WCAG 2.2 AA',
        description:
          'Web 管理面板支持英语与德语，提供高对比度浅色/深色模式、完整键盘导航，以及适配桌面与移动端的响应式布局。',
      },
    ],
    quickstartHeading: '从空白 SD 卡到进服游玩，只需 3 步',
    quickstartSubtitle: '无需 Linux 经验，全程不必输入任何终端命令。',
    quickstartSteps: [
      {
        num: '1',
        title: '刷写镜像',
        description: `下载 ${SITE.imageFilename} 并使用官方 Raspberry Pi Imager 将其刷写到 microSD 卡。`,
      },
      {
        num: '2',
        title: '插线开机',
        description:
          '插入 microSD 卡，连接网线和 USB-C 电源，首次启动等待约 1–2 分钟即可完成初始化。',
      },
      {
        num: '3',
        title: '创建并开玩',
        description:
          '打开 http://redberry.local，选择 5 种核心之一（PaperMC、Purpur、Leaf、Fabric 或 Vanilla），同意 EULA 即可在 Minecraft 中加入。',
      },
    ],
    quickstartCta: '阅读完整分步安装指南',
    hardwareHeading: '你需要准备：硬件清单',
    hardwareSubtitle:
      '为了 7×24 小时稳定运行并避免存档损坏，我们推荐以下五件硬件。查看专属硬件页面了解配置建议与 Pi 4 / Pi 5 对比。',
    hardwareCta: '查看完整硬件清单与推荐配置',
  },
  hardware: {
    badge: '推荐硬件 · Raspberry Pi 4 & 5',
    heading: 'Minecraft 服务器硬件清单',
    lead: 'RedBerry 支持所有 64 位 Raspberry Pi 4 和 Raspberry Pi 5。搭配可靠的电源、主动散热与高速 A2 microSD 卡，可让服务器全天候流畅稳定运行。',
    checklistHeading: '5 个核心组件',
    disclosureStrong: '透明度说明：',
    disclosureBeforeStar: ' 带有 ',
    disclosureAfterStar:
      ' 标记的链接为推荐硬件推广链接，不会增加你的任何费用。RedBerry 软件本身始终 100% 免费且开源。',
    comparisonHeading: '哪款 Raspberry Pi 适合你的玩家群体？',
    comparisonSubtitleBefore:
      '以下为现代 Minecraft 版本（1.21+）运行 PaperMC、Purpur 或 Leaf 且使用均衡视距（',
    comparisonSubtitleBetween: ' 至 ',
    comparisonSubtitleAfter: '）时的典型参考。',
    tableCaption: 'RedBerry 支持的各款 Raspberry Pi 型号性能对比',
    tableHeaders: {
      model: '型号',
      players: '推荐玩家数',
      instances: '并发实例数',
      power: '典型功耗',
      summary: '总结',
    },
    comparisonRows: [
      {
        model: 'Raspberry Pi 4 (4 GB)',
        players: '4–8 名玩家',
        instances: '1 个实例（最高约 2.8 GB RAM）',
        power: '约 4–6 W',
        summary: '适合少数好友联机的高性价比入门之选',
      },
      {
        model: 'Raspberry Pi 4 (8 GB)',
        players: '6–12 名玩家',
        instances: '1–2 个实例',
        power: '约 5–7 W',
        summary: '为备份和第二个世界预留更多内存余量',
      },
      {
        model: 'Raspberry Pi 5 (4 GB)',
        players: '6–12 名玩家',
        instances: '1 个实例（最高约 2.8 GB RAM）',
        power: '约 5–9 W',
        summary: '区块生成与世界保存速度大幅提升',
      },
      {
        model: 'Raspberry Pi 5 (8 GB)',
        players: '10–20+ 名玩家',
        instances: '2–3 个并发实例',
        power: '约 6–10 W',
        summary: '追求流畅体验的最佳综合选择',
      },
    ],
    ctaDownload: '下载 RedBerry 镜像',
    ctaGuide: '前往安装指南',
    items: [
      {
        id: 'raspberry-pi',
        title: 'Raspberry Pi 5 (8 GB) 或 Pi 4 (4–8 GB)',
        category: '推荐硬件',
        badge: '核心主板',
        summary:
          '8 GB 内存的 Raspberry Pi 5 拥有最强的区块生成性能，可同时运行多个 Minecraft 实例；小型好友服使用 Raspberry Pi 4（4 GB 或 8 GB）也非常合适。',
        specs: [
          '4 GB RAM：适合 1 个服务器、4–8 名玩家',
          '8 GB RAM：适合 8–20+ 名玩家或多实例托管',
          '64 位 ARMv8 CPU（官方支持 Raspberry Pi 4 & Pi 5）',
        ],
        affiliateLabel: '查看 Raspberry Pi 5 (8 GB) *',
      },
      {
        id: 'microsd',
        title: 'microSD 存储卡（32 GB+ A2 级）',
        category: '推荐硬件',
        badge: '存储',
        summary:
          'Minecraft 会持续写入区块和备份。高速 A2 级存储卡（如 SanDisk Extreme 或 Samsung PRO Plus）可减少保存卡顿并显著延长使用寿命。',
        specs: [
          '至少 32 GB（若频繁保留备份建议 64 GB 以上）',
          '应用性能等级 A2 且支持 UHS-I U3 / V30',
          '大品牌高耐久品质，更好保护你的世界存档',
        ],
        affiliateLabel: '查看 SanDisk Extreme 64 GB A2 *',
      },
      {
        id: 'power-supply',
        title: '官方 USB-C 电源（Pi 5 27 W / Pi 4 15 W）',
        category: '推荐硬件',
        badge: '供电',
        summary:
          '普通手机充电器在高负载下容易掉压。使用 Raspberry Pi 官方电源可防止意外重启和存档损坏。',
        specs: [
          'Raspberry Pi 5：官方 27 W USB-C PD 电源（5 V / 5 A）',
          'Raspberry Pi 4：官方 15 W USB-C 电源（5.1 V / 3 A）',
          '专为 7×24 小时稳定持续运行设计',
        ],
        affiliateLabel: '查看 Pi 5 入门套装（含电源与散热）*',
      },
      {
        id: 'cooling',
        title: '主动散热器与外壳（Active Cooler）',
        category: '推荐硬件',
        badge: '散热',
        summary:
          '生成新区块时 CPU 负载很高。主动散热可以避免过热降频，让服务器稳定保持 20 TPS。',
        specs: [
          'Pi 5：官方 Raspberry Pi Active Cooler 或通风外壳',
          'Pi 4：铝合金散热外壳或带风扇外壳',
          'RedBerry 控制面板会实时显示 CPU 温度',
        ],
        affiliateLabel: '查看 Pi 5 4 GB 套装（含外壳与散热）*',
      },
      {
        id: 'ethernet',
        title: '千兆以太网线（六类 Cat 6）',
        category: '推荐硬件',
        badge: '网络',
        summary:
          '直连路由器可获得最低延迟、零丢包，且无需配置 Wi-Fi，插上即可通过 http://redberry.local 即插即用。',
        specs: [
          'Cat 6 或 Cat 6a 网线（视路由器距离选 1–3 米）',
          '即插即用：首次开机自动启用 DHCP + mDNS',
          '比 Wi-Fi 延迟更稳定，适合所有在线玩家',
        ],
        affiliateLabel: '阅读网络说明',
      },
    ],
  },
  guide: {
    badge: '预计耗时：约 5–10 分钟 · 无需 Linux 经验',
    heading: '分步安装指南',
    lead: '只需简单六步，即可在你的 Raspberry Pi 4 或 Raspberry Pi 5 上从空白 microSD 卡搭建起运行中的 Minecraft 服务器。',
    stepsHeading: '6 步完成部署',
    step1: {
      titleBeforeCode: '下载 RedBerry 镜像（',
      titleAfterCode: '）',
      bodyBeforeLink: `从我们的 `,
      bodyLinkText: '下载页面',
      bodyAfterLink: ` 或直接从 GitHub Releases 下载最新版 RedBerry 镜像文件 ${SITE.imageFilename}。`,
      calloutTitle: '提示：请勿提前解压',
      calloutBodyBeforeStrong: '你',
      calloutStrong: '不需要',
      calloutBodyAfterStrong:
        '先解压 .img.xz 文件。Raspberry Pi Imager 可直接读取压缩后的 .img.xz 镜像。',
      btnDownload: '前往下载页面',
      btnImager: '下载 Raspberry Pi Imager',
    },
    step2: {
      title: '使用 Raspberry Pi Imager 刷写 microSD 卡',
      introBeforeStrong:
        '将 microSD 卡（32 GB 或更大）插入电脑并启动官方 ',
      introStrong: 'Raspberry Pi Imager',
      introAfterStrong: '。请在下方选择你的操作系统：',
      tabs: {
        windows: 'Windows',
        macos: 'macOS',
        linux: 'Linux',
      },
      windowsSteps: [
        '运行下载好的 Raspberry Pi Imager .exe 安装程序并打开软件。',
        '在“树莓派设备”中选择 Raspberry Pi 5 或 Raspberry Pi 4。',
        '点击“选择操作系统”，滚动到底部并选择“使用自定义镜像”。',
        `从下载文件夹中选中 ${SITE.imageFilename} 文件。`,
        '点击“选择储存卡”并选中你的 microSD 卡（卡内原有数据将被清空）。',
        '点击“下一步”。提示是否应用系统自定义设置时请选择“否”——RedBerry 已预先配置完成。',
        '等待写入和校验完成，然后安全弹出存储卡。',
      ],
      macosSteps: [
        '打开 Raspberry Pi Imager 的 .dmg 文件，将应用拖入“应用程序”文件夹并启动。',
        '选择你的 Raspberry Pi 型号（Pi 5 或 Pi 4）。',
        `点击“选择操作系统”→ 滚动到底部 →“使用自定义镜像”，选择 ${SITE.imageFilename}。`,
        '点击“选择储存卡”并选中你的 microSD 卡。',
        '点击“下一步”，并在系统自定义设置中选择“否”（无需手动配置 SSH）。',
        '若系统提示授予磁盘写入权限，请输入 macOS 管理员密码。',
        '写入完成后，macOS 会自动推出存储卡，此时即可拔出。',
      ],
      linuxSteps: [
        '通过包管理器安装 Raspberry Pi Imager（例如 sudo apt install rpi-imager 或 Flatpak），然后运行 rpi-imager。',
        '选择你的 Raspberry Pi 型号（Pi 5 或 Pi 4）。',
        `选择“选择操作系统”→“使用自定义镜像”→ ${SITE.imageFilename}。`,
        '在“选择储存卡”中选中你的 microSD 卡。',
        '点击“下一步”，在系统自定义设置中选择“否”——RedBerry 会自动配置网络、mDNS 和后台服务。',
        '等待校验完成后取下 microSD 卡。',
      ],
      calloutTitle: '无需手动开启 SSH',
      calloutBody:
        '你不必在 Raspberry Pi Imager 中开启 SSH 或创建 Linux 用户。RedBerry 开机即作为独立服务器设备运行，Web 控制面板直接可用。',
    },
    step3: {
      title: '插入 SD 卡、连接线缆并等待 1–2 分钟',
      items: [
        '将刷写好的 microSD 卡插入 Raspberry Pi。',
        '使用以太网线将 Raspberry Pi 连接到路由器或交换机。',
        '最后接通官方 USB-C 电源，树莓派会自动开机。',
        '首次启动请等待约 1 到 2 分钟：RedBerry 会自动扩容文件系统以利用整张 microSD 卡并启动服务。',
      ],
    },
    step4: {
      titleBeforeCode: '在浏览器中打开 ',
      titleAfterCode: '',
      intro:
        '在同一局域网内的任意电脑、手机或平板上打开浏览器，访问以下地址：',
      codeHeader: '局域网 Web 访问地址',
      noPasswordBeforeStrong:
        '为确保上手零阻力，RedBerry 在局域网中默认以',
      noPasswordStrong: '免密码登录',
      noPasswordAfterStrong:
        '启动，你将直接进入英德双语（EN/DE）管理控制面板。',
      calloutTitleBeforeCode: '如果 ',
      calloutTitleAfterCode: ' 无法打开',
      calloutBodyBeforeCode1: '请登录路由器管理页面，在已连接设备列表中找到名为 ',
      calloutBodyBetween:
        ' 的设备，然后改用其 IP 地址在浏览器中访问——例如 ',
      calloutBodyAfterCode2: '。',
    },
    step5: {
      title: '创建你的第一个 Minecraft 实例、启动并加入游戏',
      items: [
        '在 RedBerry 控制面板中点击 Create New Instance（新建实例）。',
        '为服务器命名（例如 Survival World），并选择核心：PaperMC、Purpur、Leaf、Fabric 或 Vanilla。',
        '选择 Minecraft 版本与内存分配——RedBerry 会自动选择 Java 21 或 Java 25，RAM Guard 也会给出安全内存建议。',
        '勾选同意 Mojang Minecraft EULA，然后点击 Create。',
        '点击 Start——RedBerry 会自动下载服务端 JAR 并生成世界（首次启动需 1–3 分钟）。',
        '启动 Minecraft Java 版 → 多人游戏 → 添加服务器，在服务器地址中填写 redberry.local:25565（或 你的Pi的IP:25565）。',
      ],
    },
    step6: {
      title: '可选：开启密码保护与一键 OTA 更新',
      intro:
        '世界顺利运行后，你可以在浏览器中直接管理安全选项和软件更新：',
      authStrong: '开启管理员登录：',
      authBody:
        ' 前往 System → Security 设置用户名和密码（使用 Argon2id 哈希加密），即可限制局域网内对控制面板的访问。',
      otaStrong: '一键 OTA 更新：',
      otaBody:
        ' 在 System → Updates 中，RedBerry 可检测新版本并一键自动升级。你的世界、备份和配置严格保存在 /var/lib/redberry，与 /opt/redberry 中的程序隔离，健康检查失败时会自动回滚。',
    },
    faqHeading: '常见问题（FAQ）',
    faqSubtitle: '关于更新、网络、多实例以及与朋友联机的常见解答。',
    faqs: [
      {
        question: '一键更新真的不会丢失我的 Minecraft 世界吗？',
        answer:
          '不会。RedBerry 将程序文件（/opt/redberry）与用户数据（/var/lib/redberry）严格分离。执行 OTA 更新时，系统会先安全保存正在运行的服务器，原子替换程序文件，并通过健康检查验证新版本；如遇异常会自动回滚到上一版本。',
      },
      {
        question: '如果 redberry.local 无法解析，如何找到树莓派的 IP 地址？',
        answer:
          '部分路由器或网络环境默认不转发 mDNS（.local）查询。你可以打开路由器管理后台（常见地址为 192.168.1.1 或 192.168.0.1），在 DHCP 客户端列表中查找主机名 redberry，并在浏览器和 Minecraft 中直接使用该 IPv4 地址。',
      },
      {
        question: '可以同时运行多个 Minecraft 服务器吗？',
        answer:
          '可以！每个实例使用独立端口（如 25565、25566、25567），并可搭配不同核心（PaperMC、Purpur、Leaf、Fabric 或 Vanilla）。启动实例前，内置 RAM Guard 会检查可用内存并保留系统安全余量，避免树莓派内存耗尽。',
      },
      {
        question: '局域网之外的朋友如何加入我的服务器？',
        answer:
          '默认情况下 RedBerry 仅限局域网访问。若要让朋友通过公网联机，可以在路由器上将 TCP 25565 端口转发到树莓派的 IP，或者使用更安全的 WireGuard 等 VPN 隧道。切勿将管理面板的 80 端口直接暴露到公网。',
      },
      {
        question: '可以用 Wi-Fi 代替有线网口运行 RedBerry 吗？',
        answer:
          '我们强烈建议使用有线以太网以获得最低延迟与零丢包。如果确实需要 Wi-Fi，你可以在刷写前于 Raspberry Pi Imager 的系统自定义设置中仅配置 Wi-Fi 信息。',
      },
    ],
  },
  download: {
    badgePrefix: '最新版本 · ',
    heading: '下载 RedBerry',
    lead: '适用于 Raspberry Pi 4 和 Raspberry Pi 5 的即刷 64 位 SD 卡镜像。直接托管于 GitHub Releases——免费、无广告、完全开源。',
    cardBadge: '推荐下载 · ARM64',
    cardDescription:
      '包含 Raspberry Pi OS Lite（64 位）、自动 Java 21 & 25 运行环境、mDNS（redberry.local）、轻量级 RedBerry Go 后端，以及符合 WCAG 2.2 AA 的英德双语 Web 控制面板。',
    meta: {
      versionLabel: '版本：',
      archLabel: '架构：',
      archValue: '64 位 ARM64（Pi 4 & Pi 5）',
      formatLabel: '格式：',
      formatAfterCode: '（直接使用 Raspberry Pi Imager 刷写）',
      licenseLabel: '许可证：',
      licenseValue: 'MIT（开源）',
    },
    btnDownloadPrefix: '在 GitHub Releases 下载 ',
    btnDownloadSuffix: '',
    btnGuide: '阅读安装指南',
    otaCalloutTitle: '已经在运行 RedBerry？',
    otaCalloutBeforeStrong: '你',
    otaCalloutStrong: '不需要',
    otaCalloutAfterStrong:
      '重新刷写 SD 卡！只需打开 http://redberry.local，在 System → Updates 中点击一键 OTA 更新即可升级，/var/lib/redberry 中的所有世界都会完整保留。',
    shaHeading: '校验完整性（SHA256 校验和）',
    shaIntroBeforeCode: '每个 GitHub Release 都附带 ',
    shaIntroAfterCode:
      ' 文件，方便你在刷写前验证镜像文件完整无篡改：',
    shaWindows: 'Windows (PowerShell)',
    shaMacos: 'macOS (终端)',
    shaLinux: 'Linux (终端)',
    changelogHeading: '更新日志与 OTA 更新',
    changelogBadgeSuffix: ' · 最新版本',
    changelogItems: [
      '界面直接支持 5 种 Minecraft 服务端核心：PaperMC、Purpur、Leaf、Fabric 和 Vanilla。',
      '根据所选 Minecraft 版本自动匹配 Java 21 或 Java 25 运行环境。',
      '符合 WCAG 2.2 AA 标准的英德双语（EN/DE）管理面板，支持浅色与深色模式。',
      '轻量 Go 后端（约 20 MB 内存），集成 SQLite、实时遥测（CPU、内存、温度）、WebSocket 控制台与 RAM Guard。',
      '完整的 server.properties 编辑器、白名单/OP/封禁管理、定时备份以及可选 Argon2id 身份验证。',
      '数据安全的一键 OTA 更新程序，支持 SHA256 校验与自动回滚。',
    ],
    btnAllReleases: '在 GitHub 上查看所有版本发布说明',
  },
};
