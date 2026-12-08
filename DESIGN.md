# Mind Dealers — paleta

Pixel art urbano / cyberpunk, sempre à noite: letreiros de neon sobre uma cidade índigo.
Os tokens ficam no `:root` de `public/style.css`; os letreiros do cenário ficam em `public/city.js` (`NEON`).

## Os dois protagonistas

| Papel | Cor | Hex | Uso |
| --- | --- | --- | --- |
| **Mind Dealers** | verde neon | `--md` `#22f08a` | Marca ("Dealers"), títulos de seção, links, foco, assento selecionado, papel Mind Dealer |
| **Serafim** | laranja brasa | `--sera` `#ff7a1f` | Ação e urgência: botão principal, quadro de decisão, locais clicáveis, Modo Serafim |

Cada uma tem uma escala de 5 tons para o relevo pixelado (luz em cima, sombra embaixo):

| | 100 (luz) | 300 | base | 700 (sombra) | 900 (fundo) | ink (texto sobre a cor) |
| --- | --- | --- | --- | --- | --- | --- |
| Serafim | `#ffd9b8` | `#ffa24d` | `#ff7a1f` | `#b8480a` | `#3d1402` | `#1c0a02` |
| Mind Dealers | `#c2ffdc` | `#6dffad` | `#22f08a` | `#0c8a4b` | `#072a19` | `#03170c` |

## Por que essas cores funcionam juntas

- **Matiz:** o laranja fica em ~24° e o verde em ~150°, a ~125° de distância. Essa distância é quase triádica: os dois se distinguem de imediato e nenhum "apaga" o outro, como aconteceria com cores complementares lado a lado, que vibram.
- **Fundo:** o índigo (`#07060e` a `#241d45`, ~255°) fica entre os complementares das duas cores principais (azul ~210° para o laranja e magenta ~330° para o verde). Por isso o laranja e o verde parecem mais saturados sobre ele.
- **Temperatura:** o laranja é quente e avança, então serve para chamar à ação. O verde é frio e estável, então serve para a estrutura. O papel narrativo bate com isso: o Serafim é o evento que muda a partida, e os Mind Dealers são a rede que opera nas sombras.
- **Proporção 60 · 30 · 10:** 60% índigo (fundo e painéis), 30% verde (títulos, contornos, navegação) e 10% laranja (só o que pede decisão). Listas de opções usam o laranja escuro (`--sera-900`) e só acendem por inteiro ao passar o mouse, para o laranja não virar parede.

## Cores de apoio

Ficam fora do eixo laranja–verde, para não disputar com ele:

| Token | Hex | Uso |
| --- | --- | --- |
| `--sky` | `#5aa8ff` | Cidadão, Alameda, naipe de Espadas |
| `--lilac` | `#c48bff` | Vislumbres (a obra roubada), Becos, locais noturnos |
| `--gold` | `#ffd24a` | Artista, Luxo, dinheiro, dia |
| `--bad` | `#ff4d6a` | Erro, dano, naipe de Copas |
| `--good` | `= --md-300` | Sucesso e conta verificada ✓ |

As cores de jogador (`--p0` a `--p3`: rosa, azul, amarelo e lilás) evitam laranja e verde, para ninguém confundir a cor de um jogador com um papel.

## Contraste (WCAG)

| Par | Contraste |
| --- | --- |
| Laranja sobre o fundo | 7,7 : 1 |
| Verde sobre o fundo | 13,4 : 1 |
| Texto `--sera-ink` sobre o botão laranja | 7,4 : 1 (branco dava só 2,6 : 1, por isso o texto do botão é escuro) |
| Texto `--md-ink` sobre o verde | 12,3 : 1 |
| Texto secundário `--muted` sobre o painel | 6,6 : 1 |
| Placeholder `#7d73a8` sobre o campo | 4,6 : 1 |
