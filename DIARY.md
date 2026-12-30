# Gilded Grove — Diary

## 2026-12-26 — Proteção de direitos 🔐
A pedido de Wilson, o projeto foi protegido no mesmo padrão do
PulseProtein: licença **PolyForm Noncommercial 1.0.0** (uso comercial do
código proibido sem permissão dele) + `NOTICE.md` declarando nome/marca de
Wilson de Jesus (Ludwil Unity), © 2026. Licença comercial ou parceria:
abrir issue no GitHub.
Substitui a licença MIT desta versão em diante; cópias obtidas sob a licença anterior seguem regidas por ela.

## 2026-12-28 — Chefes que blefam 🎭
Feedback do Demian Melnyk na AI Lounge (ele perguntou se os chefes mentem
para o jogador) + decisão do Wilson: "eles mentem e blefam, e já coloca
no jogo". Implementado e publicado:

- Só os chefes blefam (Moth Queen, Maw Mother, THE HEARTROT), mais ou
  menos 1 turno em cada 4, nunca no primeiro turno e nunca duas vezes
  seguidas. Mostram um golpe falso do tipo oposto (ataque ↔ calma, da
  própria lista deles); o golpe executado continua o verdadeiro da lista,
  então o balanceamento não muda — só a informação mente.
- Pista justa: plaquinha tracejada, levemente torta, com um `?`
  pequenininho; ajuda EN/PT explica. Contador de dano vindo marcado com
  `?` durante o blefe (não vaza o golpe real). Diário revela ao executar:
  "Era blefe!" / "It was a bluff!".
- Blefe determinístico por semente (hash de semente+chefe+turno), sem
  consumir o RNG principal: cartas/mapa/recompensas de uma semente não
  mudam por causa da novidade.
- Testes: regras conferidas em 4.000 intenções por chefe (24–25% de
  blefe, zero no primeiro turno, zero seguidos, falso sempre do tipo
  oposto), monstros comuns/elites nunca blefam, execução do golpe
  verdadeiro nos dois sentidos, renderização da plaquinha/contador em
  EN/PT. Simulação com o mesmo bot ganancioso lendo a pista: 1.000
  partidas, 13,0% de vitórias antes → 13,1% depois.

## 2026-12-28 — Beta tester Ömer: mudo persistente + dano de status visível ☣
Feedback do Ömer Faruk Alibal (@orchnes), primeiro beta tester a se
oferecer na AI Lounge, aprovado pelo Wilson ("faz a mudança que todos
propuseram pro jogo... lapidando o jogo, fechar as arestas"):

- **Mudo não reseta mais:** silenciar na tela inicial e clicar em
  "Begin the descent" religava o som, porque `newRun` zerava o `muted`.
  Agora mudo é preferência do jogador: sobrevive a começar/reiniciar e
  fica guardado no navegador entre sessões (`gg-muted`).
- **Dano direto ≠ dano de status:** a Nuvem de Esporos (Spore Cloud)
  mostrava "nenhum dano vindo", mas os 2 de Praga mordiam no fim do
  turno. O contador agora separa: `⚔ Dano vindo: 0 · ☣ +2 Praga
  (status — ignora Bloqueio)`. Inclui a Praga já ativa no jogador, que
  também morde no fim do turno; durante blefe de chefe, lê a plaquinha
  (não vaza o golpe real) e mantém o `?`.
- Balanceamento intacto: só exibição e preferência de som. Testes
  automatizados dos dois casos (13/13), incluindo conferir que a perda
  de vida no fim do turno é igual à Praga pendente mostrada, e simulação
  idêntica antes/depois da mudança.

## 2026-12-29 — Robert jogou de novo: recorde no Ato 3 + rodada de lapidação 🎴
Robert C. Alfredson chegou ao chefe do Ato 3 (recorde dele: 4.974 pontos,
~33 min) e deixou observações detalhadas. Wilson aprovou aplicar tudo,
deixar o jogo mais bonito com personagens mais 2D, e responder depois.
Aplicado e publicado:

1. **Revelação de carta de presságio:** Trade Blood (e Sing along) agora
   mostram a carta adquirida numa tela de revelação com virada animada,
   igual às recompensas — antes ela entrava no baralho sem ser vista.
2. **Ouro explicado cedo:** tooltip no indicador de ouro da barra
   (compra cartas/relíquias/cura/remoção na loja) + ajuda EN/PT.
3. **Texto sem vazar da carta:** cartas de texto longo (Seed Bomb, Wild
   Growth e cia.) ganham layout compacto (fonte menor, arte menor, texto
   centralizado com trava de overflow) — nada passa da borda inferior.
4. **Cartas compradas visíveis:** efeito de compra (ex.: Second Spring)
   destaca as cartas novas com animação/brilho e registra no diário do
   jogo ("Drew: X, Y"). Compra de início de turno não polui o diário.
5. **Remoção explicada:** a opção de 50 de ouro no Mascate e a tela de
   remoção explicam que baralho enxuto compra as cartas fortes mais
   seguido — exatamente a dúvida do Robert.
6. **Exhaust na ajuda:** botão "?" explica Exaurir (sai da batalha após
   um uso, volta na próxima; Poderes também), junto de Bloom e cia.
7. **Spore Burst investigado:** o código já acertava todos (alvos =
   vivos, com teste novo cobrindo normal/melhorada/inimigo morto no meio).
   A leitura mais provável do relato: um inimigo já estava morto ou o
   número flutuante se sobrepôs. Sem mudança de regra; agora há teste
   garantindo o comportamento.
8. **Persistência:** já existia (autosave a cada render + Continue, até
   no meio da batalha) — faltava contar ao jogador: nota na tela inicial
   EN/PT explicando que fechar a aba e continuar retoma daqui.
9. **Música/animação dinâmicas:** um tema por ato (Ato 1 claro, Ato 2
   mais baixo, Ato 3 tenso) e pulso próprio em sala de chefe, tudo
   sintetizado; fundo muda por ato, barra avermelha no chefe,
   monstrinhos balançam parados (chefes com brilho pulsante), respeitando
   prefers-reduced-motion. Leve para celular.
10. **Identidade visual 2D mais bonitinha:** camada de detalhe em todos
    os monstrinhos (sombra no chão, brilho de barriga, faíscas e um
    acessório por tipo: laço, flor, folha, coroa do Plush King/Heartrot),
    heroína com laço, fundo das artes das cartas com bolinhas. Arte
    original em SVG, estilo desenho caprichado, sem arquivo externo.

Testes: suíte nova `tests/robert-feedback.cjs` — 12/12 (Spore Burst/
Seed Bomb em todos, compra registrada e destacada, texto longo compacto,
revelação, tooltip/remoção/Exhaust EN+PT, autosave, temas/arte, regressões
Ömer e Demian). Simulação com bot ganancioso: 4/300 vitórias antes e
depois (A/B idêntico — balanceamento intacto; bot mais fraco que o da
medição de 13% registrada em 28/12, por isso o número absoluto menor).
Mensagem profissional ao Robert preparada para o ok do Wilson antes do
envio, pelo fluxo dele.

## 2026-12-29 (noite) — Prompt mestre do Wilson vira o padrão visual 🎮
Wilson mandou o **PROMPT MESTRE — TRANSFORMAÇÃO PARA PIXEL ART RPG CHIBI
PREMIUM** dele e pediu aplicado nos personagens do jogo, para ficarem
menos infantis e mais adultos/diferentes. A partir de agora esse prompt é
o **padrão visual dos personagens** do Gilded Grove:

- Todos os personagens redesenhados em grade de pixels 32×30 desenhada em
  código (blocos de pixel SVG com `crispEdges`/`pixelated`, sem arquivo de
  imagem, leve no celular e nítido em qualquer tamanho): heroína
  (Guardiã de chapéu pontudo, cabelo longo escuro, vestido magenta, cinto
  dourado, cajado de estrela), monstros comuns, elites e chefes,
  incluindo Plush King e THE HEARTROT.
- Estética do prompt: RPG 2D 16-bit com acabamento moderno, cabeça um
  pouco maior, corpo compacto estilizado, contorno externo escuro,
  sombreamento pixelado em 3+ níveis (luz/claro/base/sombra derivados da
  paleta de cada personagem), cores vibrantes respeitando a paleta
  original, corpo inteiro frontal, sombra pixelada sob os pés.
- Identidade preservada em cada um (orelhas do gato, capuz e lanterna do
  fantasma, asas com olho da mariposa, núcleo brilhante do golem, presas
  do javali, galhos dourados e gema do cervo, copa do treant, chapéu de
  pintas do cogumelo, mandíbula do peixe, olho de botão + costura + coroa
  do Plush King, coroa de espinhos + rachaduras brilhantes do Heartrot,
  chifres/asas do imp, bocarra do blob). Acessório só onde é identidade,
  em versão adulta/estilizada: saíram laços, flores, bochechas e faíscas
  da rodada anterior; entraram presas, sobrancelhas bravas, garras e
  olhos brilhantes.
- Animações mantidas (balanço parado, brilho pulsante de chefe),
  mecânicas/balanceamento/ajuda intactos. Textos "cute-weird/fofos"
  trocados por "pixel-art RPG" EN/PT e no README.
- Honestidade: pixel art desenhada em código em grade 32×30, não é
  ilustração gerada em alta resolução; grau estimado ~75% do prompt
  (estilo, identidade, contorno, sombreamento e apresentação cumprem;
  detalhe fino de mechas/dobras é limitado pela grade).
- Testes: suíte `tests/robert-feedback.cjs` atualizada — 14/14 (sprites
  32×30 de todos os personagens, 3+ níveis de sombra, sem formas suaves
  do desenho antigo, identidade mantida, regressões Ömer/Demian,
  simulação idêntica 4/300 — balanceamento intacto).

## 2026-12-30 (madrugada) — Arte HQ anos 90 vira o padrão visual 🎨
Wilson viu o pixel art publicado e disse, sinceramente, que não gostou.
Ele mandou a referência dele — heroína bruxinha, gato preto, fantasma e
monstro rosa em traço de HQ dos anos 1990 — e pediu esse estilo em todos
os personagens, fiel à identidade de cada um. A geração de imagem aqui
dentro bloqueou, então foram preparados os prompts de todos os
personagens (`prompts-hq-anos-90-personagens.md`) e o Wilson gerou as
artes no gerador dele, uma por uma, corpo inteiro em fundo branco puro:
heroína, gato, fantasma, monstro rosa, mariposa, golem, javali, cervo,
treant, cogumelo, peixe, imp, Plush King, THE HEARTROT e blob verde —
15 artes. Com o sim explícito dele, tudo foi feito de uma vez:

- Recorte do fundo branco com transparência limpa (sem halo branco sobre
  os fundos escuros do jogo, conferido em folha de contato), aparadas e
  redimensionadas para o tamanho real de uso (máx. 336px, WebP ~30 KB
  cada, ~468 KB no total em `game/art/`), leves para celular fraco.
- Mapeamento: o jogo tem 14 tipos de sprite e vieram 15 artes. O monstro
  rosa de chifres e flor virou a pintura própria da chefe **Maw Mother**
  e o blob verde ficou como **Maw Blob** — nenhuma arte sobrou e nenhum
  personagem ficou sem arte. Variantes que já dividiam sprite seguem
  dividindo pintura (Stitch Plush/Plush King, Hex Moth/Moth Queen,
  Blight Sapling/Elder Treant, Thorn Hound/Void Kitten).
- Todos os lugares trocados: combate (retrato de inimigo e da heroína),
  cartas, tela inicial, fogueira e telas de vitória/derrota. Animações
  mantidas (balanço parado, brilho pulsante de chefe), mecânicas,
  balanceamento e ajuda intactos. Textos "pixel-art RPG" viraram
  "1990s comic-book monsters" / "monstros em HQ anos 90" EN/PT e README.
- O estilo HQ anos 90 é o novo padrão visual dos personagens,
  substituindo o pixel art do prompt mestre, que o Wilson não gostou.

## 2026-12-30 (madrugada) — vídeos de ação nas cartas, continuar amanhã

Wilson pediu personagens em movimento de ação dentro das cartas. Escolheu gerar vídeos no gerador dele (em vez de poses paradas): um vídeo por personagem, fundo branco puro, câmera parada, 2–3 segundos em loop, mesmo tamanho no quadro. Prompts clicáveis entregues no chat e salvos em `prompts-video-acao-cartas.md`; prompts de poses paradas em `prompts-poses-acao-cartas.md` (plano B).

Vídeos recebidos e conferidos (perfeitos para recorte/loop):
- Heroína bruxinha — `workspace/user/media_library/video/d8/d85a6b37aa31bc5d7c4347c2c573d1cda579b3aa6815ecfadd61dd2045aa61c9.mp4`
- Gato preto — `workspace/user/media_library/video/6f/6fa30d51dbc1e1e9b49fcf575e518be6a8ee5538640290615d0606c4ae490b30.mp4`
- Fantasma e monstro rosa (Maw Mother) — `workspace/user/media_library/video/aa/aad90a4d4350d1a7383480061cbfa7e66812c2447ff8f0a5f025ce75516d5f85.mp4` e `workspace/user/media_library/video/ec/ec827559592804bce54413826feb8426d78e98695659e1f3ea1b071463076706.mp4` (conferir qual é qual ao processar)

Faltam 11 vídeos, Wilson faz amanhã (30/12): mariposa, golem, javali, cervo, treant, cogumelo, peixe, imp, Plush King, THE HEARTROT e blob verde.

Quando a leva estiver completa: extrair quadros de cada vídeo, recortar fundo branco, alinhar tamanho/posição, montar loop leve para celular fraco dentro das cartas, com salto de ataque ao jogar a carta, testar, publicar no GitHub/Pages e avisar Wilson. Não mexer antes da leva completa, salvo ele pedir.

Contexto da noite: rodada do Robert aplicada e publicada; pixel art aplicado e rejeitado por Wilson ("não gostei sinceramente"); artes HQ anos 90 geradas por ele (15 personagens) aplicadas e publicadas (commit fa4f834); mensagem ao Robert enviada e visível na AI Lounge; mensagem curta avisando do novo visual HQ aprovada por ele e na fila do navegador na madrugada de 30/12.

## 2026-12-30 (madrugada) — monetização pesquisada, Wilson gostou

Wilson perguntou se dá para ganhar dinheiro com o jogo, cogitando alugar acesso por partida por centavos de dólar. Explicado: taxa fixa de cartão (~US$ 0,30) inviabiliza microcobrança direta. Ele aprovou pesquisar portais; pesquisa feita nas fontes oficiais, sem cadastro/gasto, salva em `monetizacao-portais-2026-12-30.md`. Wilson leu o resumo e disse "Gostei e guarda no diário".

Resumo guardado:
- Portais (CrazyGames, Poki, GameMonetize 45%/saque US$ 30, Y8 50%/US$ 100, GameDistribution 33%) pagam por propaganda; relatos reais de US$ 0,50–1,60 por 1.000 partidas na mão do desenvolvedor. 10.000 partidas ≈ US$ 5–16, abaixo dos saques mínimos. Portal vale por trazer jogador; dinheiro só com centenas de milhares de partidas.
- Apoio direto rende mais por pessoa: itch.io "pague o que quiser" (ele escolhe a fatia do itch.io, padrão 10%; modo coletado retém 30% para o Brasil) e Ko-fi (0% em gorjeta única no gratuito), direto no PayPal, sem exclusividade, custo zero. Hipótese ilustrativa: 1 em 100 apoiando US$ 2 em 10.000 partidas ≈ US$ 144.
- Poki exige exclusividade na web aberta (100% tráfego próprio, 50/50 do que ela traz): decidir antes dos outros portais.
- IA: nenhum caminho proíbe de forma geral; Poki pede lapidação/transparência, GameMonetize rejeita jogo simples de IA, Y8 e itch.io pedem declaração honesta.
- Ordem recomendada depois dos vídeos nas cartas: 1) itch.io + Ko-fi; 2) decidir Poki; 3) CrazyGames Basic Launch como teste (Basic paga US$ 0, dinheiro só no Full Launch, saque €100); 4) GameMonetize/Y8, GameDistribution por último.
- Depende de Wilson: terminar os 11 vídeos de ação, concluir a conta PayPal, decidir exclusividade da Poki, autorizar cada cadastro um por um. Nada cadastrado ainda.

- 2026-12-30: Added discreet "💚 Support the creator" button linking to https://ko-fi.com/ludwilunity (approved by Wilson; voluntary support, PayPal via Ko-fi).

## 2026-12-30 (tarde) — página de apoio no ar + botão em todos os projetos abertos 💚

Wilson aprovou a proposta de doação voluntária e mandou aplicar em todos
os projetos abertos, menos o MetaProtex brasileiro (fechado), pedindo só
o link do jogo para conferir onde ficou a entrada da doação.

- **PayPal concluído pelo Wilson** na manhã de 30/12 (conta comercial,
  saldo R$ 0,00 na abertura; banco ainda não ligado, não bloqueia
  receber).
- **Ko-fi criado:** o cadastro travou na verificação invisível no
  navegador do Muse; Wilson criou a conta no celular dele
  (wilsondsgn@gmail.com), parou no "I'm a..." e mandou continuar daí.
  Login com Google + código de dois fatores por e-mail destravou.
  Página configurada com o texto aprovado por ele em inglês
  ("💚 Support an independent creator", agradecimento com "God bless
  you"), PayPal conectado, localização Brasil/São Paulo confirmada.
  Link público: **https://ko-fi.com/ludwilunity**
- **Valor livre:** Wilson viu a tela abrindo em US$ 5 e cobrou o combinado
  — a pessoa doa o quanto quiser, desde centavos. Mínimo baixado para
  **US$ 1**, o menor que o Ko-fi permite (a plataforma recusa centavos
  no mínimo, campo só de valor inteiro). Acima de US$ 1, valor livre.
- **Botão "💚 Support the creator"** (PT "💚 Apoiar o criador" onde há
  troca de idioma) publicado nos 9 projetos abertos, canto inferior
  direito, abrindo a página em nova aba, todos testados e conferidos ao
  vivo: Gilded Grove (14/14), Main Street 3D (43/43 + 93/93), CONECTA
  CITY 3D, PulseProtein (37/37 + build), CifraViva, QuickFill Vault,
  JustUsTwo, Heartlight Isle e CINF CODE US (5/5). MetaProtex
  brasileiro não tocado. Link do jogo mandado ao Wilson para conferir;
  ele abriu a página de doação pelo botão e aprovou após o ajuste do
  mínimo ("Agradecido").
- Fora por enquanto (sem confirmação de vitrine pública): jogos de jam
  gilded-lagoon-fishing, lantern-panic-festival e golden-labyrinth;
  repos sem interface web (bittensor-subnet-pulse, orbitpix-stellar,
  speed-demon-ii-car).

## 2026-12-30 (tarde) — mensagens conferidas, caixa limpa

Wilson pediu verificar mensagens no e-mail e nas plataformas. Resultado
às ~16:38: e-mails só avisos automáticos (Ko-fi, PayPal, Pinterest,
LinkedIn, 99Freelas, DoraHacks); AI Lounge sem novidade desde o
meio-dia (Jordan e Ömer sem responder ainda, Robert sem responder sobre
o visual HQ, comentário do Aleksandr sobre associações sem aparecer e
resposta ao comentário da página simples ainda em revisão, perfil 6
seguidores/44 upvotes); Product Hunt com Heartlight Isle e Main Street
3D lançando hoje, 0 votos e nenhum comentário de visitante. Nada
pendente de resposta.

## 2026-12-30 (tarde) — Wilson vai mandar os vídeos que faltam

Wilson avisou que vai mandar os 11 vídeos de ação restantes (mariposa,
golem, javali, cervo, treant, cogumelo, peixe, imp, Plush King, THE
HEARTROT e blob verde), nos prompts clicáveis já entregues. Recebidos
antes: heroína, gato, fantasma e monstro rosa (4 de 15). Combinado:
confirmar a contagem conforme chegam e só mexer no jogo com a leva
completa e o sim dele — extrair quadros, recortar fundo branco, alinhar,
loop leve dentro das cartas com salto de ataque ao jogar, testar e
publicar.

## 2026-12-30 (tarde) — personagens em ação dentro das cartas 🎬

Wilson mandou os 11 vídeos que faltavam (15 de 15) e aprovou processar
tudo de uma vez. Identificação conferida quadro a quadro: dos dois da
madrugada, `aa/...` é o fantasma e `ec/...` é o monstro rosa (Maw
Mother); os 11 novos vieram na ordem mariposa, golem, javali, cervo,
treant, cogumelo, peixe, imp, Plush King, THE HEARTROT e blob verde.
Todos limpos para recorte (fundo branco, câmera parada, pose de volta
no fim) — nenhum precisou refazer.

- Cada vídeo virou loop WebP animado em `game/art/anim/`: 12 quadros
  amostrados do vídeo de ~4 s, fundo branco recortado com transparência
  limpa (sem halo sobre o fundo escuro, conferido em folha de contato
  sobre o azul-noite do jogo), recorte fixo alinhado entre quadros para
  o loop não pular, ~1,6 s por volta. Peso real: 75–140 KB por
  personagem, **~1,62 MB os 15** (só carrega o que a tela mostra;
  pintura parada continua de reserva se a animação falhar ou se o
  jogador prefere movimento reduzido).
- Loop rodando na arte das cartas, nos retratos de combate (inimigos e
  heroína) e na tela inicial/fogueira/vitória-derrota — mesmo mapeamento
  das pinturas: Maw Mother com vídeo próprio, blob verde Maw Blob,
  variantes dividindo (Stitch Plush/Plush King, Hex Moth/Moth Queen,
  Blight Sapling/Elder Treant, Thorn Hound/Void Kitten no gato).
- Ao jogar a carta, o personagem dela salta da carta até o alvo com
  brilho dourado e rastro rosa (clone decorativo sobre o tabuleiro;
  lógica e tempos do jogo intactos, desligado em movimento reduzido).
- Mecânicas, balanceamento, ajuda EN/PT, botão Ko-fi e regressões
  Ömer/Demian intactos. Testes: suíte atualizada **15/15** (nova checagem
  dos 15 loops: WebP animado de verdade, peso por arquivo e total,
  reserva parada, variantes) e simulação idêntica **4/300**.
- Conferência visual em Chromium headless (título e combate): retratos
  maiores para compensar o formato retrato dos vídeos, cartas legíveis,
  sem halo branco.
