# DESIGN.md: La Casa da Marmita

## Ideia
Preto e vermelho, as cores da marca. Fundo preto, fotos reais grandes, vermelho vivo nos botões e destaques, texto branco. A abertura é uma marmita de verdade, vista de cima, que gira e destampa com o scroll. O nome aparece como uma assinatura: "LA CASA" em letra pesada branca e "da Marmita" em letra de pincel vermelha.

## Cores
| Token | Valor | Uso |
|---|---|---|
| `--preto` | `#09090a` | fundo da página |
| `--grafite` | `#131315` | painéis, pedido, vitrine |
| `--grafite-2` | `#1c1c1f` | campos, miniaturas vazias |
| `--branco` | `#f8f6f1` | texto e preços |
| `--cinza` | `#a9a6a0` | texto de apoio |
| `--acento` | `#dc1c26` | vermelho da marca: botões, faixa final, marcações |
| `--acento-texto` | `#ff4d55` | vermelho para letra sobre o preto (mais claro, para ler bem) |
| `--sobre-acento` | `#ffffff` | texto em cima do vermelho |
| `--zap` | `#25d366` | só nos botões de conversa no WhatsApp |

Não usar amarelo, creme, roxo nem degradê decorativo.

## Tipografia
- **Plus Jakarta Sans** (variável, arquivo local): títulos de seção em peso 800 e caixa alta; nomes de prato em peso 700, sem caixa alta; preços em peso 800 com o "R$" pequeno; texto em peso 400 a 600, 16 px ou mais.
- **Kaushan Script** (arquivo local): só em destaques curtos, em vermelho e levemente inclinada: "da Marmita", "Cardápio", "de segunda a sexta", "Bateu a fome?".

## Formas e espaço
- Raios: 999 px em botões e etiquetas, 18 a 26 px em fotos, 28 px em painéis.
- Linhas finas (`--linha`) separam itens; nada de cartões com sombra em grade.
- Conteúdo dentro de `.caixa` (1320 px), com as mesmas margens dos dois lados.

## Componentes
- **Botão principal (vermelho):** "Pedir pelo WhatsApp" leva ao cardápio; com itens vira "Ver pedido". O WhatsApp só abre no envio.
- **Adicionar:** círculo vermelho de 44 px com o sinal de mais. Cada toque mostra um aviso com atalho para o pedido.
- **Vitrine do produto:** abre ao tocar num prato. Fotos que deslizam, nome, preço, descrição, opções (tamanho, sabor, borda) e quantidade.
- **Pedido:** folha escura que sobe no celular e entra pela direita no computador. O WhatsApp só abre em "Enviar pedido no WhatsApp".
- **Conversa (verde):** botão redondo fixo e botões no fim da página, para falar com a casa sem montar pedido.
- **Horário de agora:** etiqueta no topo com ponto vermelho (fechado) ou verde (aberto).
- **Como chegar:** fachada (vista da rua do Google Maps) e mapa lado a lado; um embaixo do outro no celular.

## Fotos
Fundo escuro ou neutro, comida de perto, sem marcas de terceiros. As fotos atuais são provisórias (ver CREDITOS.md) e saem quando a casa mandar as próprias.

## Movimento
Curvas `cubic-bezier(0.2, 0.8, 0.2, 1)` e `cubic-bezier(0.16, 1, 0.3, 1)`. Só `transform` e `opacity`. Respeitar `prefers-reduced-motion`.
