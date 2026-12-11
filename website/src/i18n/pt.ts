import { SITE } from '../data/site';
import type { Translations } from './types';

export const pt: Translations = {
  meta: {
    tagline: 'Software Open-Source de Servidor Minecraft para Raspberry Pi',
    keywords:
      'servidor Minecraft Raspberry Pi, Raspberry Pi 5 servidor Minecraft, Raspberry Pi 4 servidor Minecraft, PaperMC Purpur Leaf Fabric Vanilla Raspberry Pi, Java 21 Java 25 ARM64, painel Minecraft auto-hospedado, imagem Raspberry Pi OS img.xz, RedBerry Minecraft',
    pages: {
      home: {
        title: 'Início',
        description:
          'O RedBerry transforma seu Raspberry Pi 4 ou 5 em um servidor Minecraft leve e open source com 5 motores (PaperMC, Purpur, Leaf, Fabric, Vanilla) e Java 21 & 25 automáticos — grave, ligue e jogue.',
      },
      guide: {
        title: 'Guia de Instalação Passo a Passo',
        description:
          'Guia RedBerry para iniciantes: grave seu cartão SD com o Raspberry Pi Imager, acesse redberry.local, crie seu primeiro servidor Minecraft e use atualizações OTA em 1 clique.',
      },
      hardware: {
        title: 'Lista de Hardware',
        description:
          'Hardware recomendado para rodar um servidor Minecraft RedBerry no Raspberry Pi: Raspberry Pi 4/5, cartão microSD A2, fonte oficial, resfriamento ativo e Ethernet Gigabit.',
      },
      download: {
        title: 'Download',
        description: `Baixe a imagem oficial do RedBerry para Raspberry Pi (${SITE.imageFilename}) no GitHub Releases — com verificação SHA256 e notas de versão.`,
      },
    },
  },
  a11y: {
    skipToMain: 'Ir para o conteúdo principal',
    homeAriaLabel: 'Página inicial do RedBerry',
    primaryNav: 'Navegação principal',
    languageSwitcher: 'Seleção de idioma',
    themeSwitchToDark: 'Mudar para o tema escuro',
    themeSwitchToLight: 'Mudar para o tema claro',
    themeLabelDark: 'Escuro',
    themeLabelLight: 'Claro',
    menuButton: 'Menu',
    copyButton: 'Copiar',
    copiedButton: 'Copiado',
    copySuccess: 'Comando copiado para a área de transferência.',
    copyError: 'Falha ao copiar. Selecione e copie o texto manualmente.',
    heroStatsLabel: 'Principais destaques',
    previewLabel: 'Prévia do painel RedBerry',
    osTabsLabel: 'Sistema operacional para o Raspberry Pi Imager',
  },
  nav: {
    home: 'Início',
    guide: 'Guia',
    hardware: 'Hardware',
    download: 'Download',
    github: 'GitHub',
  },
  footer: {
    brandHeading: `${SITE.name} — SO Open-Source para Minecraft`,
    brandSummaryBeforeLicense:
      'Software gratuito e leve de servidor Minecraft para Raspberry Pi 4 & 5. Distribuído sob a ',
    licenseName: 'Licença MIT',
    brandSummaryAfterLicense: '.',
    docsHeading: 'Documentação',
    docLinks: {
      home: 'Início',
      guide: 'Guia de Instalação Passo a Passo',
      hardware: 'Lista de Hardware',
      download: 'Baixar Imagem',
    },
    communityHeading: 'Open Source & Comunidade',
    communityLinks: {
      github: 'Repositório no GitHub',
      contributing: 'Guia de Contribuição',
      releases: 'Versões & Changelog',
      sponsors: 'Apoiar o Projeto',
    },
    bottomLeft: 'RedBerry é 100% Open Source (Licença MIT) — sem assinaturas, sem paywalls.',
    bottomRight:
      'Minecraft é uma marca registrada da Mojang AB. Sem afiliação oficial com a Mojang ou a Raspberry Pi.',
  },
  sponsor: {
    badge: '100% Open Source · Licença MIT',
    heading: 'Gratuito para todos — desenvolvido em aberto',
    description:
      'O RedBerry é totalmente open source, sem anúncios e sem paywalls. Se o RedBerry economiza seu tempo ou mantém sua comunidade online, você pode apoiar o projeto com uma estrela no GitHub, um pull request ou uma doação opcional para hardware de testes e hospedagem.',
    contributeGithub: 'Contribuir no GitHub',
    githubSponsors: 'GitHub Sponsors',
    supportKofi: 'Apoiar no Ko-fi',
    creatorSite: 'bitekenny.com',
  },
  home: {
    heroBadge: `Open Source · Licença MIT · Raspberry Pi 4 & 5 · ${SITE.version}`,
    heroTitle: 'Transforme seu Raspberry Pi em um servidor Minecraft — pronto em 5 minutos.',
    heroLeadBeforeCode:
      'O RedBerry é uma imagem de sistema operacional leve e totalmente gratuita para o seu Raspberry Pi. Grave o cartão SD, conecte os cabos e gerencie mundos PaperMC, Purpur, Leaf, Fabric ou Vanilla direto do navegador em ',
    heroLeadAfterCode: '.',
    ctaDownload: `Baixar Imagem (${SITE.version})`,
    ctaGuide: 'Guia de Instalação Passo a Passo',
    stats: [
      { value: '~20 MB', label: 'RAM usada pelo backend Go' },
      { value: '5 motores', label: 'Paper, Purpur, Leaf, Fabric, Vanilla' },
      { value: 'Java 21 & 25', label: 'Seleção automática de runtime' },
      { value: 'UI EN / DE', label: 'Painel bilíngue WCAG 2.2 AA' },
    ],
    preview: {
      cpuLabel: 'Uso de CPU',
      ramLabel: 'RAM livre',
      tempLabel: 'Temperatura',
      instance1Name: 'Sobrevivência em Família',
      instance1Meta: 'PaperMC 1.21.4 · Porta 25565 · 3,0 GB RAM',
      instance1Status: 'Online · 5/12',
      instance2Name: 'Lab Fabric com Mods',
      instance2Meta: 'Fabric 1.21.4 · Porta 25566 · 2,0 GB RAM',
      instance2Status: 'Parado',
    },
    featuresHeading: 'Projetado para máximo desempenho no Raspberry Pi',
    featuresSubtitle:
      'Sem pilhas web pesadas, sem sobrecarga do Docker e sem precisar de terminal: o RedBerry extrai o máximo do hardware do seu Pi.',
    features: [
      {
        num: '01',
        title: 'Plug & Play',
        codeBadge: '.img.xz',
        description:
          'Imagem 64 bits pronta para gravar no Raspberry Pi. Grave com o Raspberry Pi Imager — Java 21 & 25 automáticos, mDNS (redberry.local) e o serviço do servidor funcionam de imediato.',
      },
      {
        num: '02',
        title: 'Backend Go com ~20 MB de RAM',
        description:
          'O binário estático único em Go consome memória mínima e quase zero CPU em repouso, deixando o máximo de RAM livre para seus mundos Minecraft.',
      },
      {
        num: '03',
        title: 'Multi-instância & RAM Guard',
        description:
          'Execute vários servidores Minecraft lado a lado em portas diferentes. O RAM Guard integrado evita excesso de alocação de memória para manter o Pi sempre estável.',
      },
      {
        num: '04',
        title: '5 motores & Java 21/25 automático',
        description:
          'Instale PaperMC, Purpur, Leaf, Fabric ou Vanilla oficial diretamente pelo navegador. O RedBerry seleciona automaticamente Java 21 ou Java 25 conforme a versão do Minecraft.',
      },
      {
        num: '05',
        title: 'Atualizações OTA em 1 clique',
        description:
          'Atualize o RedBerry diretamente pela interface web. Os binários (/opt/redberry) e os mundos (/var/lib/redberry) ficam estritamente separados, com verificação SHA256 e reversão automática.',
      },
      {
        num: '06',
        title: 'Bilíngue EN/DE & WCAG 2.2 AA',
        description:
          'O painel web vem em inglês e alemão com modos claro e escuro de alto contraste, navegação completa por teclado e layout responsivo para desktop e celular.',
      },
    ],
    quickstartHeading: 'De um cartão SD vazio ao jogo em 3 passos',
    quickstartSubtitle: 'Sem experiência em Linux e sem digitar um único comando no terminal.',
    quickstartSteps: [
      {
        num: '1',
        title: 'Grave a imagem',
        description: `Baixe ${SITE.imageFilename} e grave no seu cartão microSD usando o Raspberry Pi Imager oficial.`,
      },
      {
        num: '2',
        title: 'Conecte e ligue',
        description:
          'Insira o cartão microSD, conecte o cabo Ethernet e a fonte USB-C e aguarde de 1 a 2 minutos na primeira inicialização.',
      },
      {
        num: '3',
        title: 'Crie e jogue',
        description:
          'Acesse http://redberry.local, escolha um dos 5 motores (PaperMC, Purpur, Leaf, Fabric ou Vanilla), aceite o EULA e entre pelo Minecraft.',
      },
    ],
    quickstartCta: 'Ler o Guia Completo Passo a Passo',
    hardwareHeading: 'O que você precisa: Lista de Hardware',
    hardwareSubtitle:
      'Para operação confiável 24/7 sem corrupção de mundos, recomendamos estes cinco componentes. Confira nossa página dedicada de hardware para comparativos entre Pi 4 e Pi 5.',
    hardwareCta: 'Ver Lista Completa de Hardware e Recomendações',
  },
  hardware: {
    badge: 'Hardware Recomendado · Raspberry Pi 4 & 5',
    heading: 'Lista de Hardware para o Seu Servidor Minecraft',
    lead: 'O RedBerry roda em qualquer Raspberry Pi 4 ou Raspberry Pi 5 de 64 bits. Combinar a placa com uma fonte confiável, resfriamento ativo e um cartão microSD A2 rápido mantém seu servidor estável 24/7.',
    checklistHeading: 'Os 5 Componentes Essenciais',
    disclosureStrong: 'Nota de transparência:',
    disclosureBeforeStar: ' Links marcados com ',
    disclosureAfterStar:
      ' são links de afiliado para hardware recomendado, sem nenhum custo extra para você. O RedBerry em si é sempre 100% gratuito e open source.',
    comparisonHeading: 'Qual Raspberry Pi combina com o seu grupo de jogadores?',
    comparisonSubtitleBefore:
      'Referências típicas para versões modernas do Minecraft (1.21+) rodando PaperMC, Purpur ou Leaf com distância de visão equilibrada (',
    comparisonSubtitleBetween: ' a ',
    comparisonSubtitleAfter: ').',
    tableCaption: 'Comparativo de desempenho dos modelos Raspberry Pi suportados pelo RedBerry',
    tableHeaders: {
      model: 'Modelo',
      players: 'Jogadores recomendados',
      instances: 'Instâncias simultâneas',
      power: 'Consumo típico',
      summary: 'Resumo',
    },
    comparisonRows: [
      {
        model: 'Raspberry Pi 4 (4 GB)',
        players: '4–8 jogadores',
        instances: '1 instância (até ~2,8 GB RAM)',
        power: '~4–6 W',
        summary: 'Ótima opção de entrada para pequenos grupos de amigos',
      },
      {
        model: 'Raspberry Pi 4 (8 GB)',
        players: '6–12 jogadores',
        instances: '1–2 instâncias',
        power: '~5–7 W',
        summary: 'Folga extra para backups e um segundo mundo',
      },
      {
        model: 'Raspberry Pi 5 (4 GB)',
        players: '6–12 jogadores',
        instances: '1 instância (até ~2,8 GB RAM)',
        power: '~5–9 W',
        summary: 'Geração de chunks e salvamentos muito mais rápidos',
      },
      {
        model: 'Raspberry Pi 5 (8 GB)',
        players: '10–20+ jogadores',
        instances: '2–3 instâncias simultâneas',
        power: '~6–10 W',
        summary: 'Melhor escolha geral para desempenho fluido',
      },
    ],
    ctaDownload: 'Baixar Imagem RedBerry',
    ctaGuide: 'Seguir para o Guia de Instalação',
    items: [
      {
        id: 'raspberry-pi',
        title: 'Raspberry Pi 5 (8 GB) ou Pi 4 (4–8 GB)',
        category: 'Hardware Recomendado',
        badge: 'Placa Principal',
        summary:
          'Um Raspberry Pi 5 com 8 GB de RAM entrega o melhor desempenho na geração de chunks e suporta várias instâncias Minecraft ao mesmo tempo. Um Raspberry Pi 4 (4 GB ou 8 GB) funciona muito bem para grupos menores.',
        specs: [
          '4 GB de RAM: ideal para 1 servidor com 4–8 jogadores',
          '8 GB de RAM: ideal para 8–20+ jogadores ou hospedagem multi-instância',
          'CPU ARMv8 64 bits (Raspberry Pi 4 & Pi 5 oficialmente suportados)',
        ],
        affiliateLabel: 'Ver Raspberry Pi 5 (8 GB) *',
      },
      {
        id: 'microsd',
        title: 'Cartão microSD (32 GB+ classe A2)',
        category: 'Hardware Recomendado',
        badge: 'Armazenamento',
        summary:
          'O Minecraft grava chunks e backups continuamente. Um cartão rápido com classificação A2 (como SanDisk Extreme ou Samsung PRO Plus) evita travamentos ao salvar e dura muito mais.',
        specs: [
          'Pelo menos 32 GB (64 GB recomendados se mantiver backups frequentes)',
          'Classe de desempenho de aplicativos A2 & UHS-I U3 / V30',
          'Alta durabilidade de marca confiável para proteger seus mundos',
        ],
        affiliateLabel: 'Ver SanDisk Extreme 64 GB A2 *',
      },
      {
        id: 'power-supply',
        title: 'Fonte USB-C Oficial (27 W Pi 5 / 15 W Pi 4)',
        category: 'Hardware Recomendado',
        badge: 'Energia',
        summary:
          'Carregadores de celular costumam sofrer quedas de tensão sob carga pesada. Uma fonte oficial da Raspberry Pi protege seu servidor contra reinicializações inesperadas e mundos corrompidos.',
        specs: [
          'Raspberry Pi 5: Fonte oficial USB-C PD 27 W (5 V / 5 A)',
          'Raspberry Pi 4: Fonte oficial USB-C 15 W (5,1 V / 3 A)',
          'Projetada para operação contínua e estável 24/7',
        ],
        affiliateLabel: 'Ver Kit Inicial Pi 5 (com fonte e cooler) *',
      },
      {
        id: 'cooling',
        title: 'Resfriamento Ativo & Case (Active Cooler)',
        category: 'Hardware Recomendado',
        badge: 'Refrigeração',
        summary:
          'Gerar novos chunks no Minecraft exige bastante da CPU. O resfriamento ativo evita redução de clock por calor e mantém seu servidor firme em 20 TPS.',
        specs: [
          'Pi 5: Raspberry Pi Active Cooler oficial ou case ventilado',
          'Pi 4: Case dissipador de alumínio ou gabinete com ventoinha',
          'O RedBerry exibe a temperatura da CPU ao vivo no painel',
        ],
        affiliateLabel: 'Ver Kit Pi 5 4 GB (com case e cooler) *',
      },
      {
        id: 'ethernet',
        title: 'Cabo Ethernet Gigabit (Cat 6)',
        category: 'Hardware Recomendado',
        badge: 'Rede',
        summary:
          'Conectar diretamente ao roteador oferece o menor ping, zero perda de pacotes e acesso plug-and-play imediato em http://redberry.local sem precisar configurar Wi-Fi.',
        specs: [
          'Cabo de rede Cat 6 ou Cat 6a (1 a 3 metros conforme a posição do roteador)',
          'Plug & Play: DHCP + mDNS funcionam automaticamente na primeira inicialização',
          'Latência mais estável do que Wi-Fi para todos os jogadores conectados',
        ],
        affiliateLabel: 'Ler notas de rede',
      },
    ],
  },
  guide: {
    badge: 'Tempo estimado: ~5–10 minutos · Não exige experiência com Linux',
    heading: 'Guia de Instalação Passo a Passo',
    lead: 'Seis passos diretos para sair de um cartão microSD vazio até um servidor Minecraft funcionando no seu Raspberry Pi 4 ou Raspberry Pi 5.',
    stepsHeading: 'Configuração em 6 Passos',
    step1: {
      titleBeforeCode: 'Baixe a Imagem do RedBerry (',
      titleAfterCode: ')',
      bodyBeforeLink: `Baixe o arquivo de imagem mais recente do RedBerry ${SITE.imageFilename} na nossa `,
      bodyLinkText: 'página de Download',
      bodyAfterLink: ' ou diretamente no GitHub Releases.',
      calloutTitle: 'Dica: não extraia o arquivo',
      calloutBodyBeforeStrong: 'Você ',
      calloutStrong: 'não',
      calloutBodyAfterStrong:
        ' precisa descompactar o arquivo .img.xz antes. O Raspberry Pi Imager lê imagens .img.xz compactadas diretamente.',
      btnDownload: 'Ir para a Página de Download',
      btnImager: 'Baixar Raspberry Pi Imager',
    },
    step2: {
      title: 'Grave o Cartão microSD com o Raspberry Pi Imager',
      introBeforeStrong:
        'Insira seu cartão microSD (32 GB ou maior) no computador e abra o ',
      introStrong: 'Raspberry Pi Imager',
      introAfterStrong: ' oficial. Escolha seu sistema operacional abaixo:',
      tabs: {
        windows: 'Windows',
        macos: 'macOS',
        linux: 'Linux',
      },
      windowsSteps: [
        'Execute o instalador .exe do Raspberry Pi Imager baixado e abra o aplicativo.',
        'Em Dispositivo Raspberry Pi, escolha Raspberry Pi 5 ou Raspberry Pi 4.',
        'Clique em Escolher SO, role até o final e selecione Usar personalizado.',
        `Escolha o arquivo ${SITE.imageFilename} baixado na pasta Downloads.`,
        'Clique em Escolher Armazenamento e selecione seu cartão microSD (todos os dados atuais serão apagados).',
        'Clique em Avançar. Quando perguntado se deseja aplicar personalização de SO, escolha Não — o RedBerry já vem pré-configurado.',
        'Aguarde a gravação e a verificação terminarem e remova o cartão com segurança.',
      ],
      macosSteps: [
        'Abra o arquivo .dmg do Raspberry Pi Imager, arraste o aplicativo para Aplicativos e execute-o.',
        'Selecione o modelo do seu Raspberry Pi (Pi 5 ou Pi 4).',
        `Clique em Escolher SO → role até o final → Usar personalizado e selecione ${SITE.imageFilename}.`,
        'Clique em Escolher Armazenamento e selecione seu cartão microSD.',
        'Clique em Avançar e escolha Não para personalização de SO (não é preciso configurar SSH manualmente).',
        'Digite sua senha de administrador do macOS se solicitado para permitir a gravação no disco.',
        'Quando a gravação concluir, o macOS ejeta o cartão automaticamente para você retirá-lo.',
      ],
      linuxSteps: [
        'Instale o Raspberry Pi Imager pelo gerenciador de pacotes (por exemplo sudo apt install rpi-imager ou Flatpak) e execute rpi-imager.',
        'Selecione o modelo do seu Raspberry Pi (Pi 5 ou Pi 4).',
        `Selecione Escolher SO → Usar personalizado → ${SITE.imageFilename}.`,
        'Selecione seu cartão microSD em Escolher Armazenamento.',
        'Clique em Avançar e escolha Não para personalização de SO — o RedBerry configura rede, mDNS e serviços automaticamente.',
        'Aguarde a verificação finalizar e remova o cartão microSD.',
      ],
      calloutTitle: 'Sem necessidade de SSH manual',
      calloutBody:
        'Você não precisa habilitar SSH nem criar usuário Linux no Raspberry Pi Imager. O RedBerry inicia diretamente como um servidor pronto para uso com seu painel web ativo.',
    },
    step3: {
      title: 'Insira o Cartão SD, Conecte os Cabos e Aguarde 1–2 Minutos',
      items: [
        'Insira o cartão microSD gravado no seu Raspberry Pi.',
        'Conecte o Raspberry Pi ao roteador ou switch de rede usando um cabo Ethernet.',
        'Conecte a fonte USB-C oficial por último. O Pi ligará automaticamente.',
        'Aguarde cerca de 1 a 2 minutos na primeira inicialização: o RedBerry expande automaticamente o sistema de arquivos para usar toda a capacidade do microSD e inicia o serviço.',
      ],
    },
    step4: {
      titleBeforeCode: 'Abra ',
      titleAfterCode: ' no Navegador',
      intro:
        'Em qualquer computador, celular ou tablet conectado à mesma rede doméstica, abra o navegador e acesse:',
      codeHeader: 'Endereço web na rede local',
      noPasswordBeforeStrong:
        'Para tornar a instalação prática, o RedBerry inicia na sua rede local ',
      noPasswordStrong: 'sem pedir senha',
      noPasswordAfterStrong:
        '. Você abrirá diretamente o painel de administração bilíngue (EN/DE).',
      calloutTitleBeforeCode: 'Se ',
      calloutTitleAfterCode: ' não carregar',
      calloutBodyBeforeCode1:
        'Abra a página de administração do seu roteador, procure o dispositivo chamado ',
      calloutBodyBetween:
        ' na lista de dispositivos conectados e digite o endereço IP dele no navegador — por exemplo ',
      calloutBodyAfterCode2: '.',
    },
    step5: {
      title: 'Crie Sua Primeira Instância Minecraft, Inicie e Jogue',
      items: [
        'No painel do RedBerry, clique em Create New Instance (Criar Nova Instância).',
        'Dê um nome ao servidor (ex.: Mundo Sobrevivência) e escolha o motor: PaperMC, Purpur, Leaf, Fabric ou Vanilla.',
        'Escolha a versão do Minecraft e a quantidade de RAM — o RedBerry seleciona automaticamente Java 21 ou Java 25 e o RAM Guard sugere um limite seguro.',
        'Marque a caixa aceitando o EULA do Minecraft da Mojang e clique em Create.',
        'Clique em Start — o RedBerry baixa o JAR do servidor e gera seu mundo (a primeira inicialização leva de 1 a 3 minutos).',
        'Abra o Minecraft Java Edition → Multijogador → Adicionar Servidor e informe redberry.local:25565 (ou IP-DO-SEU-PI:25565) como endereço do servidor.',
      ],
    },
    step6: {
      title: 'Opcional: Ativar Senha & Atualizações OTA em 1 Clique',
      intro:
        'Com o seu mundo já rodando, você pode gerenciar a segurança e as atualizações direto pelo navegador:',
      authStrong: 'Ativar Login de Administrador:',
      authBody:
        ' Acesse System → Security para definir um usuário e senha (criptografados com Argon2id) sempre que quiser restringir o acesso ao painel na sua rede.',
      otaStrong: 'Atualizações OTA em 1 Clique:',
      otaBody:
        ' Em System → Updates, o RedBerry verifica novas versões e atualiza automaticamente com um clique. Seus mundos, backups e configurações ficam estritamente em /var/lib/redberry, separados da aplicação em /opt/redberry — com reversão automática caso a verificação de integridade falhe.',
    },
    faqHeading: 'Perguntas Frequentes (FAQ)',
    faqSubtitle:
      'Respostas sobre atualizações, rede, múltiplas instâncias e como jogar com amigos.',
    faqs: [
      {
        question: 'Meus mundos do Minecraft são realmente preservados em uma atualização de 1 clique?',
        answer:
          'Sim. O RedBerry separa rigorosamente os binários da aplicação (/opt/redberry) dos dados do usuário (/var/lib/redberry). Durante uma atualização OTA, servidores ativos são salvos corretamente, o binário é substituído de forma atômica e uma verificação de saúde valida a nova versão. Se algo falhar, o RedBerry reverte automaticamente para a versão anterior.',
      },
      {
        question: 'Como descubro o IP do meu Pi se redberry.local não resolver?',
        answer:
          'Alguns roteadores ou configurações de rede não encaminham consultas mDNS (.local) automaticamente. Abra o painel do seu roteador (geralmente 192.168.1.1 ou 192.168.0.1) e procure o hostname redberry na lista de clientes DHCP. Você pode usar esse endereço IPv4 diretamente no navegador e no Minecraft.',
      },
      {
        question: 'Posso rodar vários servidores Minecraft ao mesmo tempo?',
        answer:
          'Sim! Cada instância roda em sua própria porta (como 25565, 25566, 25567) e pode usar um motor diferente (PaperMC, Purpur, Leaf, Fabric ou Vanilla). Antes de iniciar uma instância, o RAM Guard verifica a memória disponível mais uma reserva de segurança para que o Raspberry Pi nunca fique sem RAM.',
      },
      {
        question: 'Como amigos fora da minha rede doméstica podem entrar no servidor?',
        answer:
          'Por padrão, o RedBerry só é acessível na sua rede local. Para permitir conexões pela internet, você pode redirecionar a porta TCP 25565 no roteador para o IP do Raspberry Pi ou — ainda mais seguro — usar um túnel VPN como o WireGuard. Nunca exponha a porta 80 do painel administrativo diretamente na internet pública.',
      },
      {
        question: 'Posso usar o RedBerry no Wi-Fi em vez de Ethernet?',
        answer:
          'Recomendamos fortemente o uso de Ethernet para o menor ping e zero perda de pacotes. Ainda assim, se preferir Wi-Fi, você pode configurar apenas suas credenciais de Wi-Fi no menu de personalização de SO do Raspberry Pi Imager antes de gravar o cartão.',
      },
    ],
  },
  download: {
    badgePrefix: 'Versão Mais Recente · ',
    heading: 'Baixar RedBerry',
    lead: 'Imagem 64 bits pronta para gravar em cartão SD para Raspberry Pi 4 e Raspberry Pi 5. Hospedada diretamente no GitHub Releases — gratuita, sem anúncios e open source.',
    cardBadge: 'Download Recomendado · ARM64',
    cardDescription:
      'Inclui Raspberry Pi OS Lite (64 bits), runtimes automáticos Java 21 & 25, mDNS (redberry.local), o backend leve em Go do RedBerry e o painel web bilíngue EN/DE conforme WCAG 2.2 AA.',
    meta: {
      versionLabel: 'Versão:',
      archLabel: 'Arquitetura:',
      archValue: 'ARM64 64 bits (Pi 4 & Pi 5)',
      formatLabel: 'Formato:',
      formatAfterCode: ' (grave diretamente com o Raspberry Pi Imager)',
      licenseLabel: 'Licença:',
      licenseValue: 'MIT (Open Source)',
    },
    btnDownloadPrefix: 'Baixar ',
    btnDownloadSuffix: ' no GitHub Releases',
    btnGuide: 'Ler Guia de Instalação',
    otaCalloutTitle: 'Já está usando o RedBerry?',
    otaCalloutBeforeStrong: 'Você ',
    otaCalloutStrong: 'não',
    otaCalloutAfterStrong:
      ' precisa regravar seu cartão SD! Basta abrir http://redberry.local e atualizar em System → Updates usando o atualizador OTA em 1 clique. Todos os mundos em /var/lib/redberry são preservados.',
    shaHeading: 'Verificar Integridade (Checksum SHA256)',
    shaIntroBeforeCode: 'Cada release no GitHub inclui um arquivo ',
    shaIntroAfterCode:
      ' para você confirmar que o download está completo e íntegro antes de gravar:',
    shaWindows: 'Windows (PowerShell)',
    shaMacos: 'macOS (Terminal)',
    shaLinux: 'Linux (Terminal)',
    changelogHeading: 'Changelog & Atualizações OTA',
    changelogBadgeSuffix: ' · Versão Mais Recente',
    changelogItems: [
      '5 motores de servidor Minecraft suportados diretamente na interface: PaperMC, Purpur, Leaf, Fabric e Vanilla.',
      'Seleção automática de runtime Java 21 & Java 25 conforme a versão escolhida do Minecraft.',
      'Painel administrativo bilíngue inglês e alemão (EN/DE) construído nos padrões WCAG 2.2 AA com modos claro e escuro.',
      'Backend Go leve (~20 MB de RAM) com SQLite, telemetria ao vivo (CPU, RAM, temperatura), console WebSocket e RAM Guard.',
      'Editor completo de server.properties, gestão de whitelist/ops/bans, backups agendados e autenticação opcional Argon2id.',
      'Atualizador OTA em 1 clique seguro para dados com verificação SHA256 e reversão automática.',
    ],
    btnAllReleases: 'Ver Todas as Notas de Versão no GitHub',
  },
};
