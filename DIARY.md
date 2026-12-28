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
