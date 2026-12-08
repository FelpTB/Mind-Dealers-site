'use strict';
// Textos das janelas de dúvida (botões "?") dentro da partida.
// Cada tópico: título, explicação curta (HTML fixo), tópicos relacionados e âncora no manual.
const HELP = {
  objetivo: {
    t: 'Objetivo do jogo', a: 'objetivo', rel: ['artista', 'minddealer', 'cidadao'],
    h: `<p>Cada jogador tem uma <b>função secreta</b> com um jeito próprio de vencer:</p>
      <ul><li><b>Artista:</b> impedir que os vislumbres da sua obra se espalhem.</li>
      <li><b>Mind Dealer:</b> espalhar vislumbres pela cidade ou eliminar o Artista.</li>
      <li><b>Cidadão</b> (2 jogadores): juntar vislumbres na mão ou ganhar a confiança do Artista.</li></ul>
      <p>Ninguém sabe a função dos outros. Observe o que cada um faz e blefe.</p>`,
  },
  artista: {
    t: 'Artista', a: 'funcoes', rel: ['serafim', 'confianca', 'vislumbre'],
    h: `<p>Você protege sua obra. Vence se:</p>
      <ul><li><b>ao fim da partida</b> o Mind Dealer estiver eliminado e nenhum Cidadão tiver 3+ vislumbres na mão; ou</li>
      <li><b>num amanhecer</b> não houver nenhum Vislumbre nos locais.</li></ul>
      <p>Sua arma secreta é o <b>Modo Serafim</b>. Se você for eliminado, o jogo acaba e o Mind Dealer vence.</p>
      <p class="muted">Antes do Modo Serafim você <b>não</b> pode usar os efeitos dos Vislumbres.</p>`,
  },
  minddealer: {
    t: 'Mind Dealer', a: 'funcoes', rel: ['vislumbre', 'influenciar', 'diaNoite'],
    h: `<p>Você espalha os vislumbres da obra roubada. Vence se:</p>
      <ul><li><b>num amanhecer</b>, todos os locais tiverem pelo menos um Vislumbre revelado;</li>
      <li><b>num amanhecer</b>, houver 15 Vislumbres revelados nos locais;</li>
      <li>você chegar <b>vivo</b> ao fim da partida; ou</li>
      <li>o Artista for eliminado.</li></ul>
      <p>Para colocar Vislumbres nos locais, use <b>Influenciar</b> deixando um Vislumbre da sua mão.</p>`,
  },
  cidadao: {
    t: 'Cidadão', a: 'funcoes', rel: ['vislumbre', 'confianca', 'interagir'],
    h: `<p>Você quer ver a obra do Artista. Vence se:</p>
      <ul><li>estiver <b>vivo com 3 ou mais vislumbres</b> na mão (equipados contam) no fim da partida; ou</li>
      <li>tiver o <b>Marcador de Confiança</b> e estiver vivo quando o Artista vencer.</li></ul>
      <p>Você pode vencer junto com o outro Cidadão ou com o Mind Dealer. Pegue Vislumbres nos locais (Influenciar) ou dos outros jogadores (Interagir).</p>`,
  },
  serafim: {
    t: 'Modo Serafim', a: 'serafim', rel: ['artista', 'confianca', 'vislumbre'],
    h: `<p>É o poder escondido do <b>Artista</b>. Ele pode ativá-lo em qualquer virada de dia e noite, e é <b>obrigado</b> a ativar:</p>
      <ul><li>no fim do Período 4; ou</li><li>na próxima virada depois que sua função for revelada (ex.: <i>Contrato de Detetive</i>, <i>Sabedoria do Serafim</i>).</li></ul>
      <p><b>Ao ativar:</b></p>
      <ul><li>a função do Artista é revelada e ele vira o <b>Serafim</b> (✦ no mapa);</li>
      <li>o jogo pula para o <b>Período Final</b> (3 rodadas);</li>
      <li>todos voltam para o <b>Edifício Ashton</b>;</li>
      <li>o Serafim compra até ter <b>7 cartas</b> (seu limite passa a ser 7);</li>
      <li>ele pode dar o <b>Marcador de Confiança</b> a alguém.</li></ul>
      <p>O Serafim pode usar os efeitos <b>Modo Serafim</b> das cartas de Vislumbre.</p>
      <p class="muted">Nas viradas, todos respondem uma pergunta igual e privada, para ninguém descobrir quem é o Artista pela pergunta.</p>`,
  },
  confianca: {
    t: 'Marcador de Confiança', a: 'serafim', rel: ['serafim', 'cidadao'],
    h: `<p>Ao entrar no Modo Serafim, o Artista pode dar o marcador a outro jogador.</p>
      <ul><li>Se for um <b>Cidadão</b>, ele vence junto com o Artista quando o Artista vencer.</li>
      <li>Mas se esse Cidadão terminar com <b>3+ vislumbres</b>, o Artista perde mesmo assim (e o Cidadão vence pela regra dele).</li>
      <li>Dado ao Mind Dealer, não tem efeito.</li></ul>`,
  },
  vislumbre: {
    t: 'Vislumbres', a: 'conceitos', rel: ['serafim', 'mao', 'diaNoite'],
    h: `<p>Cartas com a etiqueta <span class="tag vis">Vislumbre</span> são pedaços da obra roubada. São o centro de todas as vitórias:</p>
      <ul><li><b>na mão</b> (ou equipados): contam para o Cidadão (3+);</li>
      <li><b>nos locais</b>, revelados no amanhecer: contam para o Mind Dealer (todos os locais ou 15) e contra o Artista.</li></ul>
      <p>O efeito delas (<b>Modo Serafim:</b>) só pode ser usado pelo Serafim. Para os outros, servem para trocar e como pontos de vida.</p>
      <p class="muted">Vislumbres no Mercado contam como revelados.</p>`,
  },
  mao: {
    t: 'Mão = vida', a: 'cartas-regras', rel: ['baralhos', 'equip'],
    h: `<ul><li>Suas cartas na mão são seus <b>pontos de vida</b>.</li>
      <li>Cada ponto de <b>dano</b> é uma carta descartada.</li>
      <li>Sem cartas na mão, você é <b>eliminado</b> (seus equipamentos vão para o descarte).</li>
      <li>Limite: <b>5 cartas</b> (7 para o Serafim). Passou? O site pede para você escolher o que descartar.</li>
      <li>Equipar tira a carta da mão, então diminui sua vida.</li></ul>`,
  },
  baralhos: {
    t: 'Baralhos e descarte', a: 'cartas-regras', rel: ['mao'],
    h: `<p>Há dois baralhos: <b>normal</b> e <b>luxo</b> (cartas mais fortes, com borda dourada). Cada um tem sua pilha de descarte, visível em <b>Ver descartes</b>.</p>
      <p>Se um baralho acabar, o descarte dele é embaralhado e vira o novo baralho.</p>`,
  },
  acao: {
    t: 'Carta de Ação', a: 'cartas-regras', rel: ['turno'],
    h: `<p>Use no seu turno com o botão <b>Usar</b> na carta. Gasta <b>1 ação</b> e a carta vai para o descarte.</p>`,
  },
  reacao: {
    t: 'Carta de Reação', a: 'cartas-regras', rel: ['mao'],
    h: `<p>Usada <b>em resposta</b> a algo, mesmo fora da sua vez: quando alguém usa uma carta em você, interage com você, etc.</p>
      <p>Não gasta ação. Você não precisa ficar atento: <b>o site pergunta</b> se quer usá-la no momento certo.</p>`,
  },
  revelacao: {
    t: 'Carta de Revelação', a: 'cartas-regras', rel: ['influenciar', 'diaNoite'],
    h: `<p>Não se usa da mão. Deixe a carta num local com <b>Influenciar</b>. O efeito dispara quando ela é <b>revelada</b>: no amanhecer (virada de noite para dia) ou por <i>Amanhecer Adiantado</i>.</p>
      <p class="muted">Dica: deixá-la à noite esconde a armadilha até o amanhecer.</p>`,
  },
  equip: {
    t: 'Carta de Equipamento', a: 'cartas-regras', rel: ['mao', 'turno'],
    h: `<p>Use o botão <b>Equipar</b> (gasta 1 ação). A carta fica à vista na sua área de equipamento.</p>
      <ul><li>Você só pode ter <b>1 equipamento</b> (2 com <i>Aumento de Inventário</i>). Se já tiver um, escolhe qual descartar.</li>
      <li>“Equipado:” vale enquanto a carta estiver equipada.</li>
      <li>“Equipado: Ação:” é uma ação extra que o equipamento permite (gasta 1 ação do turno).</li></ul>`,
  },
  prestigio: {
    t: 'Prestígio', a: 'conceitos', rel: ['ordem', 'movimento'],
    h: `<p>Sua posição na hierarquia de Crimmor, de <b>1 (Alto)</b> a <b>4 (Baixo)</b>; 2 e 3 são <b>Médio</b>. A tabela de jogadores está sempre nessa ordem.</p>
      <ul><li>Subir = ir em direção ao 1. Quem sobe troca de lugar com quem está logo acima.</li>
      <li>Descer = ir em direção ao 4. Quem desce troca com quem está logo abaixo.</li>
      <li>Quem está no 4 não pode descer (nem usar Alameda, Corrupção, Plot Armor).</li></ul>
      <p>O prestígio decide quem escolhe primeiro a ordem de turno, quem pode Influenciar no Banco e quem paga ao passar por Becos.</p>`,
  },
  ordem: {
    t: 'Trilha de Movimento e Manipular', a: 'ordem', rel: ['prestigio', 'movimento'],
    h: `<p>No início de cada rodada, do maior para o menor prestígio, cada um escolhe uma posição na Trilha de Movimento:</p>
      <table class="rtable narrow"><tr><th>Posição</th><th>Passos</th></tr><tr><td>1 (joga primeiro)</td><td>2</td></tr><tr><td>2</td><td>3</td></tr><tr><td>3</td><td>3</td></tr><tr><td>4 (joga por último)</td><td>4</td></tr></table>
      <p><b>Manipular:</b> o jogador de prestígio mais alto pode descer 1 nível para escolher a posição de <b>outro</b> jogador.</p>`,
  },
  turno: {
    t: 'Seu turno', a: 'acoes', rel: ['movimento', 'influenciar', 'interagir'],
    h: `<p>Você tem <b>2 ações</b> e os <b>passos</b> da sua posição na Trilha de Movimento. Pode alternar entre andar e agir.</p>
      <ul><li><b>Influenciar:</b> trocar uma carta da mão com uma carta do local.</li>
      <li><b>Interagir:</b> trocar uma carta com um jogador no mesmo local.</li>
      <li><b>Usar</b> uma carta de Ação, ou <b>Equipar</b> um equipamento (botões nas cartas).</li>
      <li><b>Ação do local</b> (Metrô, Rádio, Cassino) ou de um equipamento (ex.: Faca).</li></ul>
      <p>Botão apagado = ação impossível agora; o motivo aparece embaixo. Termine com <b>Encerrar turno</b>.</p>`,
  },
  influenciar: {
    t: 'Influenciar', a: 'acoes', rel: ['locais', 'revelacao', 'vislumbre'],
    h: `<p>Troque <b>uma carta da sua mão</b> por <b>uma carta do local</b> onde você está (1 ação).</p>
      <ol class="steps"><li>Clique em <b>Influenciar</b>.</li><li>Escolha a carta do local que vai pegar (à noite, às cegas).</li><li>Escolha a carta da mão que vai deixar e confirme.</li></ol>
      <p>É assim que Vislumbres e cartas de Revelação vão parar nos locais. No <b>Hospital</b>, com menos de 5 cartas, dá para pegar sem deixar nada.</p>`,
  },
  interagir: {
    t: 'Interagir', a: 'acoes', rel: ['reacao'],
    h: `<p>Troque uma carta com outro jogador <b>no mesmo local</b> (1 ação): cada um escolhe a carta que entrega. Não pode ser recusado, mas <i>Enganação</i> e <i>Conversa Longa</i> mudam a troca.</p>
      <p>Na <b>Estação de Rádio</b> dá para interagir com qualquer jogador do mapa.</p>`,
  },
  movimento: {
    t: 'Movimento e caminhos', a: 'movimento', rel: ['locais', 'prestigio'],
    h: `<p>Cada caminho custa <b>1 passo</b>. Os destinos possíveis acendem em verde no mapa.</p>
      <ul><li><b>Calçada</b> (linha lisa): livre.</li>
      <li><b>Alameda</b> (tracejado azul): você <b>desce 1 de prestígio</b>. Quem está no 4 não passa.</li>
      <li><b>Beco</b> (pontilhado laranja): prestígio <b>Alto ou Médio descarta 1 carta</b>; Baixo passa de graça.</li></ul>
      <p>Não dá para entrar em local <b>lotado</b> ou <b>fechado</b>.</p>`,
  },
  locais: {
    t: 'Locais', a: 'locais', rel: ['movimento', 'diaNoite', 'influenciar'],
    h: `<p>Cada local tem:</p>
      <ul><li><b>Horário:</b> Dia, Noite ou 24h. Fora dele, fica fechado (listrado no mapa).</li>
      <li><b>Lotação:</b> o número ao lado do nome (ex.: 2/4).</li>
      <li><b>Cartas de influência</b> e, às vezes, uma regra ou ação especial.</li></ul>
      <p>Se um local fechar com você dentro, você fica, mas ali só pode Influenciar. <b>Clique num local</b> do mapa para ver a regra dele.</p>`,
  },
  diaNoite: {
    t: 'Dia e noite', a: 'manutencao', rel: ['revelacao', 'cassino', 'serafim'],
    h: `<p>Os períodos alternam entre dia e noite (2 rodadas cada; o Final tem 3).</p>
      <ul><li><b>De dia</b>, as cartas dos locais ficam à vista. Banco e Metrô abertos.</li>
      <li><b>À noite</b>, ficam escondidas (menos no Mercado). Cassino aberto.</li></ul>
      <p><b>No amanhecer</b> as cartas são reveladas: Revelações disparam, apostas do Cassino são pagas e o site confere as vitórias do Artista e do Mind Dealer.</p>
      <p>Em toda virada o Hospital é reabastecido, o Mercado troca as cartas e o Artista pode ativar o Modo Serafim.</p>`,
  },
  rodadas: {
    t: 'Rodadas e períodos', a: 'rodada', rel: ['diaNoite', 'ordem'],
    h: `<p>A partida tem <b>11 rodadas</b>:</p>
      <ul><li>Períodos 1 a 4: 2 rodadas cada, alternando ☀ dia e ☾ noite.</li>
      <li><b>Período Final</b>: rodadas 9 (dia), 10 (noite) e 11 (dia).</li></ul>
      <p>O Modo Serafim pula direto para o Período Final. No fim dele, o jogo termina e as vitórias são conferidas.</p>`,
  },
  cassino: {
    t: 'Cassino', a: 'locais', rel: ['diaNoite'],
    h: `<p>Abre à noite. Ação <b>Apostar</b>: palpite de 0 a 5 de quantos vislumbres a <b>Arena</b> vai revelar no próximo amanhecer. Cada número só pode ser apostado por uma pessoa.</p>
      <p>Quem acerta compra 2 cartas, +1 por outro apostador. Cartas além do limite são descartadas, e cada uma faz o apostador subir 1 de prestígio.</p>`,
  },
  registro: {
    t: 'Registro', a: 'tela', rel: [],
    h: `<p>Tudo o que aconteceu na partida, do mais antigo ao mais novo. Linhas com 🔒 são privadas: só você vê (por exemplo, cartas que você espiou).</p>`,
  },
  escondida: {
    t: 'Carta escondida', a: 'manutencao', rel: ['diaNoite'],
    h: `<p>Cartas com <b>?</b> estão viradas para baixo: é noite, ou ela foi deixada à noite. Ninguém sabe o que é até o amanhecer (ou um <i>Amanhecer Adiantado</i>).</p>`,
  },
};

// Esclarecimentos de como cada carta funciona no site.
const CARD_NOTES = {
  surto: 'O site pergunta no início do seu turno se você quer revelá-la. Depois de revelada, vai para o descarte.',
  olhar: 'Vislumbre: só o Serafim pode usar. As cartas aparecem numa janela privada.',
  sacrificio: 'Se o alvo usar Extintor, o efeito inteiro é cancelado, inclusive o seu descarte.',
  espelho: 'Quando alguém usa uma carta em você, o site pergunta se quer refletir. O Espelho continua equipado.',
  plotarmor: 'Quando for descartar, o site pergunta se você prefere descer de prestígio no lugar.',
  explosao: 'Só fica ativa se o Serafim a deixar num local com Influenciar. O próprio Serafim não é atingido.',
  dor: 'Oferecida quando você recebe o efeito de uma carta e existe outro jogador além de você e de quem usou.',
  escudo: 'Oferecida quando você recebe o efeito de uma carta.',
  incendiar: 'Descarta todo o equipamento do alvo. Quem a tiver equipada descarta 1 carta no início de cada turno seu. Não vale como Ataque na Sede dos Mercenários.',
  detetive: '“Olhar a carta” = ver uma carta da mão do alvo, escolhida às cegas. Com 3 cópias, você gasta as 3 e revela a função de alguém a todos.',
  sabedoria: 'Vislumbre: só o Serafim pode usar.',
  barreira: 'Enquanto estiver revelada, só prestígio Alto entra no local.',
  enganacao: 'Oferecida quando alguém interage com você.',
  extintor: 'Oferecida quando alguém usa uma carta de Ataque em você. Cancela o efeito inteiro.',
  conversa: 'Oferecida quando você interage (ou interagem com você).',
  vida: 'Quando a divisão não é exata, as cartas que sobram vão primeiro para quem tem menor prestígio.',
  faca: 'Aparece como botão “Faca: atacar” no seu turno. Não vale como Ataque na Sede dos Mercenários.',
  facacombate: 'Aparece como botão “Faca de Combate: atacar” no seu turno. Não vale como Ataque na Sede dos Mercenários.',
  roupa: 'É descartada depois de anular um ataque.',
  aura: 'Vislumbre: o efeito só vale para o Serafim.',
};
const CARD_CAT = {
  Ataque: 'Cartas de Ataque podem ser canceladas por Extintor de Incêndio e Roupa de Proteção. Usadas com “Usar” na Sede dos Mercenários, ficam no local e você pega uma carta de lá.',
  Defesa: 'Protege você de ataques e efeitos de outros jogadores.',
  Movimento: 'Move jogadores sem gastar passos.',
  Utilidade: 'Compra cartas, informação ou outras vantagens.',
};
