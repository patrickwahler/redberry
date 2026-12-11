import type { HelpContent } from './types';

export const helpPt: HelpContent = {
  articles: {
    gamemode: {
      title: 'Alternar de Survival para Creative (e vice-versa)',
      summary:
        'No Minecraft, alterar "gamemode" nas Configurações do Servidor afeta por padrão apenas novos jogadores. Jogadores que já entraram mantêm o modo salvo.',
      bullets: [
        'Imediatamente com o servidor rodando (sem reiniciar): na aba "Console e Status", execute "gamemode creative <Jogador>" (ou "gamemode creative @a" para todos online).',
        'Permanente para todos ao entrar: em "Configurações do Servidor", defina "gamemode" como "creative" E ative "force-gamemode", depois salve e reinicie.',
        'Alterar no chat do jogo: adicione-se em "Jogadores e Listas → Operadores (ops)" para usar "/gamemode creative" ou "/gamemode survival" direto no chat.',
      ],
    },
    'whitelist-ops': {
      title: 'Gerenciar Whitelist, Operadores (OP) e Banimentos',
      summary:
        'Novas instâncias RedBerry começam com a whitelist desativada para que amigos na sua rede local possam entrar imediatamente.',
      bullets: [
        'Ativar/desativar whitelist ao vivo: em "Jogadores e Listas → Whitelist", use a caixa "Ativar whitelist" no topo. Se o servidor estiver rodando, entra em vigor na hora.',
        'Operadores (OP): o nível 4 concede permissões totais de admin (incluindo /stop e /op). O nível 2 é suficiente para /gamemode, /tp e /give.',
        'Jogadores e IPs banidos: salvos em banned-players.json e banned-ips.json. Você também pode usar "ban <Jogador>" ou "pardon <Jogador>" no console ao vivo.',
      ],
    },
    'seed-reset': {
      title: 'Alterar a Seed do mundo ou gerar um mundo novo',
      summary:
        'O Minecraft só lê a seed (level-seed) ao criar uma nova pasta de mundo pela primeira vez.',
      bullets: [
        'Para aplicar uma nova seed ou reiniciar do zero: defina o "level-seed" desejado em "Configurações do Servidor" e altere "level-name" de "world" para ex. "world2".',
        'Salve e reinicie o servidor — o Minecraft gerará um mundo novo e limpo nessa pasta.',
        'Sua pasta de mundo anterior permanece intacta no disco para você voltar quando quiser.',
      ],
    },
    'engines-bedrock': {
      title: 'Qual motor de servidor é melhor para Raspberry Pi? (incl. Bedrock / GeyserMC)',
      summary:
        'No Raspberry Pi, baixo uso de RAM e eficiência single-core são essenciais — Paper, Purpur, Leaf e Fabric são as melhores escolhas.',
      bullets: [
        'PaperMC, Purpur e Leaf: a melhor escolha para quase todo servidor em Raspberry Pi. Baixo uso de RAM/CPU, 100% compatíveis com clientes Vanilla e suporte completo a plugins.',
        'Fabric: ótimo para mods leves de desempenho no servidor (como Lithium ou FerriteCore). Modpacks pesados de Forge/NeoForge costumam exceder a RAM de um Raspberry Pi.',
        'Jogadores Bedrock (console, celular, tablet): use um servidor Paper ou Purpur e instale o plugin GeyserMC (com Floodgate) para Bedrock e Java jogarem juntos.',
        'Por que não Folia no Raspberry Pi? O Folia só compensa em servidores grandes com 16+ núcleos de CPU e quebra a compatibilidade com a maioria dos plugins.',
      ],
    },
    performance: {
      title: 'Otimizar desempenho e carga de CPU no Raspberry Pi',
      summary:
        'Alto uso de CPU ao explorar novos chunks é normal no Raspberry Pi — poucos ajustes deixam o servidor bem mais fluido e frio.',
      bullets: [
        'Prefira PaperMC ao Vanilla: o PaperMC funciona com clientes Minecraft normais e reduz o uso de CPU no Raspberry Pi em 2–3×.',
        'Distância de visão e simulação: "view-distance = 8" e "simulation-distance = 6" reduzem os chunks ativos em ~60% com quase nenhuma diferença visual.',
        'Proteja seu cartão microSD: "sync-chunk-writes = false" evita travamentos de E/S ao salvar o mundo.',
        'Observe a temperatura da CPU: acima de 80 °C o Raspberry Pi reduz o clock — um cooler ativo geralmente mantém abaixo de 55 °C.',
      ],
    },
    'multi-instance': {
      title: 'Múltiplas instâncias simultâneas e RAM-Guard',
      summary:
        'Você pode criar vários mundos Minecraft e rodar vários ao mesmo tempo em portas diferentes.',
      bullets: [
        'Portas automáticas: o RedBerry atribui portas livres automaticamente (25565, 25566, 25567 …). Jogadores conectam usando "redberry.local:25566" ou "<IP-do-Pi>:25566".',
        'RAM-Guard: antes de iniciar uma instância, o RedBerry verifica a memória disponível mais um buffer de segurança para o Linux (padrão 512 MB, ajustável em Configurações).',
        'Se faltar memória, uma janela permite parar outra instância em execução na hora.',
      ],
    },
    network: {
      title: 'Conectar com amigos (LAN e Internet)',
      summary:
        'Na sua rede doméstica, "redberry.local:25565" ou o IP local do seu Pi funcionam imediatamente.',
      bullets: [
        'Jogar pela Internet: configure redirecionamento de porta (TCP) no roteador apenas para a porta do Minecraft (ex. 25565 → IP do Raspberry Pi).',
        'Regra de segurança: nunca exponha a porta 80 do painel admin do RedBerry diretamente para a Internet.',
        'Ative a proteção por senha em "Configurações e Atualizações" se dispositivos não confiáveis compartilham sua rede.',
      ],
    },
    'java-backups': {
      title: 'Versões do Java (21 e 25) e Backups do mundo',
      summary:
        'O RedBerry gerencia automaticamente o runtime Java correto e inclui backups integrados por instância.',
      bullets: [
        'Java 25 automático: Minecraft 26.x exige Java 25, enquanto 1.21.x roda em Java 21. Se faltar Java 25 no Pi, o RedBerry baixa automaticamente o Eclipse Temurin 25 (ARM64) na primeira inicialização.',
        'Backups: use a aba "Backups" para criar arquivos .tar.gz compactados do seu mundo e configurações a qualquer momento.',
        'Restauração: pare a instância antes de restaurar um backup para manter os arquivos do mundo íntegros.',
      ],
    },
    'ota-auth': {
      title: 'Atualizações em 1 clique (OTA) e Esqueci a senha',
      summary:
        'Você nunca precisa regravar o cartão SD para atualizar o RedBerry — binários do app e seus dados ficam estritamente separados.',
      bullets: [
        'Atualizações seguras: os binários do RedBerry ficam em /opt/redberry, enquanto mundos, configurações e backups ficam em /var/lib/redberry e nunca são sobrescritos.',
        'Rollback automático: se uma nova versão falhar após reiniciar, o watchdog restaura o binário anterior automaticamente.',
        'Esqueceu a senha de admin? Conecte via SSH no Pi e execute "sudo -u redberry /opt/redberry/redberry --data-dir /var/lib/redberry --reset-auth".',
      ],
    },
  },
  commands: {
    'gamemode-creative': 'Coloca um jogador no modo Criativo imediatamente',
    'gamemode-survival': 'Coloca todos os jogadores online no modo Sobrevivência',
    op: 'Concede permissões de operador (admin) a um jogador',
    'whitelist-toggle': 'Ativa ou desativa a whitelist ao vivo',
    'whitelist-add': 'Adiciona um jogador à whitelist ao vivo',
    'time-day': 'Define o horário do mundo para manhã / dia',
    'weather-clear': 'Limpa chuva ou tempestades imediatamente',
    difficulty: 'Altera a dificuldade com o servidor em execução',
    'save-all': 'Salva o mundo no disco imediatamente',
  },
};
