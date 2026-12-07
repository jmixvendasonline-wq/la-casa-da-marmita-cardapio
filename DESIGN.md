# DESIGN.md: La Casa da Marmita

## Ideia
Fundo preto, fotos reais grandes e um único amarelo, o mesmo que a casa usa nos cardápios. A abertura é uma marmita de verdade, vista de cima, que gira e destampa com o scroll.

## Cores
| Token | Valor | Uso |
|---|---|---|
| `--preto` | `#09090a` | fundo da página |
| `--grafite` | `#131315` | painéis, comanda |
| `--grafite-2` | `#1c1c1f` | campos, miniaturas vazias |
| `--branco` | `#f8f6f1` | texto |
| `--cinza` | `#a9a6a0` | texto de apoio |
| `--acento` | `#ffc21a` | botões, preços em destaque, faixa final |
| `--sobre-acento` | `#0b0b0c` | texto em cima do amarelo |

O vermelho aparece só dentro da logo. Não usar roxo, degradê decorativo nem uma segunda cor de destaque.

## Tipografia
Uma família: **Archivo** (variável, arquivo local).
- Títulos: peso 850, largura 118%, caixa alta, entrelinha entre 0,9 e 1.
- Preços: peso 800, largura 106%, algarismos tabulares.
- Texto: peso 400 a 650, largura normal, 16 px ou mais, linhas de até 58 caracteres.

## Formas e espaço
- Raios: 999 px em botões e etiquetas, 18 a 26 px em fotos, 28 px em painéis.
- Linhas finas (`--linha`) separam itens; nada de cartões com sombra em grade.
- Conteúdo dentro de `.caixa` (1320 px), com as mesmas margens dos dois lados.

## Componentes
- **Botão principal:** amarelo, texto preto, sempre "Pedir pelo WhatsApp". Um por tela.
- **Adicionar:** círculo amarelo de 44 px com o sinal de mais.
- **Item do cardápio:** foto quadrada, nome, descrição, preço e adicionar.
- **Comanda:** folha escura que sobe no celular e entra pela direita no computador.

## Fotos
Fundo escuro ou neutro, comida de perto, sem marcas de terceiros. As fotos atuais são provisórias (ver CREDITOS.md) e saem quando a casa mandar as próprias.

## Movimento
Curvas `cubic-bezier(0.2, 0.8, 0.2, 1)` e `cubic-bezier(0.16, 1, 0.3, 1)`. Só `transform` e `opacity`. Respeitar `prefers-reduced-motion`.
