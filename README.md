# La Casa da Marmita

Página de apresentação da La Casa da Marmita, restaurante em Perdizes/MG. Site estático (HTML, CSS e JavaScript puros), feito pela Ztrix Studio.

## Publicar

1. Crie um repositório no GitHub e envie todos os arquivos desta pasta para a raiz dele.
2. Na Netlify: **Add new site > Import an existing project**, escolha o repositório e confirme. Não há comando de build; o `netlify.toml` já aponta a pasta de publicação.
3. Depois de ter o domínio, troque os dois caminhos `assets/img/og.jpg` do `index.html` (meta `og:image` e JSON-LD) pelo endereço completo, por exemplo `https://dominio.com.br/assets/img/og.jpg`. Sem isso a miniatura não aparece ao compartilhar o link.

## Trocar textos

Tudo fica no `index.html`. Procure por `[CONFIRMAR]` para achar o que ainda depende do cliente. A lista completa está em `CONFIRMAR.md`.

- Cardápio completo: é gerado pelo arquivo `tools/cardapio.py` (a lista de itens e preços fica no topo dele). Edite a lista e rode `python3 tools/cardapio.py`, ou edite direto a seção `cardapio` do `index.html`.
- Destaques e abertura: seção `cozinha` e os blocos `ato` (almoço, tamanhos, lanche e pizza).
- Frete: seção `frete`.
- Horários: a tabela da seção `onde`, o JSON-LD no `<head>` e a constante `TURNOS` em `assets/js/site.js` (os três precisam bater).
- WhatsApp e telefone: procure por `5534991480876`.

## Trocar fotos

As fotos ficam em `assets/img`, em WebP. Mantenha o mesmo nome e a mesma proporção para não precisar mexer no HTML.

| Arquivo | Formato | O que é |
| --- | --- | --- |
| `disco-almoco-1100.webp` e `-640` | 1:1, fundo transparente, recorte redondo | Prato visto de cima (abertura) |
| `disco-lanche-1100.webp` e `-640` | 1:1, fundo escuro sumindo nas bordas | Hambúrguer de frente (abertura) |
| `disco-noite-1100.webp` e `-640` | 1:1, fundo transparente, recorte redondo | Pizza vista de cima (abertura) |
| `lanches`, `hamburguer`, `espetinhos`, `macarrao`, `mexidao`, `porcoes` (`-900.webp` e `-520`) | 1:1, assunto no centro | Fotos redondas da seção "O que sai da chapa" |
| `selo.png` | 1:1 | Mascote da logo, usado no topo e no rodapé |
| `logo.png` | 1:1 | Logo completa, usada na seção "Sobre" |
| `og.jpg` | 1200 x 630 | Miniatura ao compartilhar o link |

O prato e a pizza da abertura precisam ser fotografados bem de cima, com o prato inteiro no quadro: são eles que giram com o scroll. Todas as fotos do site aparecem redondas, então o assunto tem que estar no centro.

## Fotos provisórias

Todas as fotos de comida são de banco de imagens gratuito (Pexels, licença livre para uso comercial) e servem só de prévia. IDs no Pexels: 8992843 (prato), 27582711 (pizza), 12034622 (hambúrguer da abertura), 19247568 (lanche), 18713425 (hambúrguer), 37080266 (espetinhos), 8545576 (macarrão), 4940832 (mexidão), 8954208 (porção). A única imagem do cliente é a logo.

## Como o site funciona

- **Abertura:** a seção `.cena` fica presa na tela e passa por cinco etapas conforme o scroll (a casa, almoço, tamanhos da marmita, lanche e pizza). Para deixar mais lenta ou mais rápida, mude a altura `720vh` em `.com-cena .cena` no CSS. Sem JavaScript, ou com "reduzir movimento" ligado no aparelho, ela vira uma página comum, com o mesmo conteúdo.
- **Horários:** o site destaca o dia de hoje e diz se a casa está aberta, sempre pela hora de Brasília.
- **Cardápio:** 49 itens em 9 categorias, uma por vez; no celular a faixa de categorias desliza para o lado.
- **WhatsApp:** botão redondo flutuante em todas as telas, além dos botões do topo e do fechamento.
- **Sem rastreadores:** não há analytics nem fontes externas. Os únicos recursos de terceiros são o mapa e o Street View do Google (a foto da fachada vem do Street View, no ponto do perfil da casa).
- **Ampliar depois:** o cardápio com pedidos pode entrar como nova seção ou nova página; os itens e preços já estão em blocos separados (`.prato` e `.painel`).
