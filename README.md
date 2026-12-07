# La Casa da Marmita

Site da La Casa da Marmita (Perdizes, MG): cardápio digital com pedido pelo WhatsApp.
Feito pela Ztrix Studio. HTML, CSS e JavaScript puros, sem build e sem backend.

## Publicar na Netlify

1. Suba esta pasta para um repositório no GitHub.
2. Na Netlify: **Add new site > Import an existing project**, escolha o repositório.
3. Deixe o comando de build vazio e a pasta de publicação como `.` (o `netlify.toml` já diz isso).
4. Depois de definir o domínio, troque `assets/og.jpg` por um endereço completo (com `https://`) nas tags `og:image` e no JSON-LD do `index.html`.

Para ver no computador: `python3 -m http.server` dentro da pasta e abrir `http://localhost:8000`.

## Trocar textos, preços e fotos

Quase tudo fica em **`js/cardapio.js`**:

- **Cardápio do dia:** em `marmitaDoDia`, mude `data` (ano-mês-dia) e `itens`.
- **Preços e pratos:** cada item tem `nome`, `preco` (com ponto: `19.99`) e `desc`.
- **Fotos dos pratos:** `foto` é a miniatura da lista (quadrada, 420 px ou mais) e `fotos` é a lista da vitrine que abre ao tocar no prato (quantas quiser, 800 px ou mais). Salve em `assets/fotos/` e aponte os campos.
- **Foto da categoria:** campo `foto` de cada categoria (proporção 4:5).
- **Taxas de entrega e horários:** `entrega` e `horarios`, no topo do arquivo.
- **WhatsApp:** `whatsapp`, só números, com 55 e DDD.

Textos das seções (abertura, a casa, rodapé) ficam no `index.html`. Se mudar o horário, mude também a tabela e o JSON-LD nesse arquivo.

A foto da abertura são dois arquivos: `assets/fotos/marmita.webp` (marmita aberta, vista de cima, fundo transparente) e `assets/fotos/marmita-tampa.webp` (a tampa com a etiqueta). Para trocar, mantenha o mesmo tamanho (1200 x 844).

## Estrutura

```
index.html        página única
css/estilo.css    estilos (tokens no topo)
js/cardapio.js    dados: cardápio, preços, horários, fotos
js/app.js         cardápio, comanda, horários e a cena da abertura
assets/           logo, fontes e fotos
DESIGN.md         cores, fontes e regras visuais
CONFIRMAR.md      o que falta confirmar com o cliente
CREDITOS.md       origem das fotos provisórias
```

## Movimento

- A abertura fica presa na tela e é guiada pelo scroll: a marmita gira, a tampa levanta e sai, e o painel do dia entra. Só `transform` e `opacity`, com o laço parado quando nada muda.
- Uma entrada orquestrada no carregamento (título, marmita, texto). Não há animação em laço nem itens surgindo a cada seção.
- Toques: botões respondem ao clique, fotos dão um leve zoom com o cursor, o pedido desliza ao abrir.
- Com "reduzir movimento" ligado no aparelho, a abertura vira uma composição parada e as transições somem.

## Como o pedido funciona

O botão vermelho leva ao cardápio. Tocar num prato abre a vitrine dele: fotos, descrição, tamanho ou sabor e quantidade. O + coloca direto no pedido. Cada item adicionado mostra um aviso com o atalho "Ver pedido". A pessoa pode fechar o pedido e continuar escolhendo quantas vezes quiser. O WhatsApp só abre no botão "Enviar pedido no WhatsApp", com a mensagem pronta (itens, entrega ou retirada, taxa e total). Os botões verdes abrem uma conversa direta, sem pedido.

## Privacidade

O site não usa cookies de rastreio nem ferramentas de terceiros, fora o mapa do Google incorporado. Nome e endereço digitados no pedido vão só para a mensagem do WhatsApp. Os itens do pedido ficam guardados no navegador da pessoa (localStorage) para ela não perder o pedido.
