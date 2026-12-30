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
