/* =========================================================================
   LA CASA DA MARMITA: dados do site
   Este é o único arquivo que precisa ser editado no dia a dia.
   - Trocar o cardápio do dia: mude "data" e "itens" em marmitaDoDia.
   - Trocar preço: mude o número em "preco" (use ponto: 19.99).
   - Trocar a foto de um prato: salve a foto nova em assets/fotos e aponte
     o campo "foto" do item para ela. As fotos atuais são provisórias (banco
     de imagens) e devem ser trocadas pelas fotos reais da casa.
   ========================================================================= */
window.CASA = {
  nome: "La Casa da Marmita",
  whatsapp: "5534991480876",
  telefone: "(34) 99148-0876",

  /* Taxas de entrega (aparecem na comanda) */
  entrega: [
    { id: "perdizes", nome: "Perdizes", taxa: 3.0 },
    { id: "morada", nome: "Morada Nova ou Distrito Industrial", taxa: 4.0 }
  ],

  /* Horário: 0 = domingo ... 6 = sábado. Cada dia é uma lista de [abre, fecha]. */
  horarios: {
    0: [],
    1: [["11:00", "13:30"], ["19:00", "22:00"]],
    2: [["11:00", "13:30"], ["19:00", "22:00"]],
    3: [["11:00", "13:30"], ["19:00", "22:00"]],
    4: [["11:00", "13:30"], ["19:00", "22:00"]],
    5: [["11:00", "13:30"], ["19:00", "22:00"]],
    6: []
  },

  /* Cardápio do dia: aparece na abertura, ao lado da marmita. */
  marmitaDoDia: {
    data: "2026-12-07",
    itens: [
      "Arroz branco",
      "Feijão de caldo",
      "Fricassê de frango",
      "Batata frita",
      "Coxão mole bovino na chapa",
      "Salada: alface, cenoura e repolho"
    ],
    brinde: "Suco de brinde"
  },

  categorias: [
    {
      id: "marmitex",
      foto: "assets/fotos/cat-marmitex.webp",
      nome: "Marmitex",
      nota: "O cardápio muda todo dia. O de hoje está na abertura da página.",
      itens: [
        { id: "mx-padrao", foto: "assets/fotos/mx-padrao.webp", nome: "Marmitex Padrão", preco: 19.99 },
        { id: "mx-slim", foto: "assets/fotos/mx-slim.webp", nome: "Marmitex Slim", preco: 17.99 },
        { id: "mx-pf", foto: "assets/fotos/mx-pf.webp", nome: "Prato Feito", preco: 22.0 }
      ]
    },
    {
      id: "lanches",
      foto: "assets/fotos/cat-lanches.webp",
      nome: "Lanches",
      itens: [
        { id: "l01", foto: "assets/fotos/l01.webp", n: "01", nome: "X-churrasco", preco: 21.0, desc: "Pão, carne bovina, presunto e muçarela." },
        { id: "l02", foto: "assets/fotos/l02.webp", n: "02", nome: "X-churrasco bacon", preco: 22.0, desc: "Pão, carne bovina, presunto, muçarela, bacon e ovo." },
        { id: "l03", foto: "assets/fotos/l03.webp", n: "03", nome: "X-churrasco com bacon e salada", preco: 23.0, desc: "Pão, carne bovina, presunto, muçarela, bacon, milho, alface, tomate e batata palha." },
        { id: "l04", foto: "assets/fotos/l04.webp", n: "04", nome: "X-churrasco tudo", preco: 28.0, desc: "Pão, carne bovina, presunto, muçarela, bacon, ovo, salsicha, hambúrguer, milho, alface, tomate e batata palha." },
        { id: "l05", foto: "assets/fotos/l05.webp", n: "05", nome: "X-frango bacon", preco: 22.0, desc: "Pão, filé de frango, presunto, muçarela, bacon e ovo." },
        { id: "l06", foto: "assets/fotos/l06.webp", n: "06", nome: "X-frango egg", preco: 23.0, desc: "Pão, filé de frango, presunto, muçarela, bacon, ovo, alface, tomate e batata palha." },
        { id: "l07", foto: "assets/fotos/l07.webp", n: "07", nome: "X-frango salada", preco: 23.0, desc: "Pão, filé de frango, presunto, muçarela, bacon, milho, ovo, alface, tomate e batata palha." },
        { id: "l08", foto: "assets/fotos/l08.webp", n: "08", nome: "X-frango tudo", preco: 28.0, desc: "Pão, filé de frango, presunto, muçarela, bacon, ovo, salsicha, milho, alface, tomate e batata palha." }
      ]
    },
    {
      id: "pao-frances",
      foto: "assets/fotos/cat-pao-frances.webp",
      nome: "No pão francês",
      itens: [
        { id: "pf1", foto: "assets/fotos/pf1.webp", nome: "Sanduíche de carne", preco: 21.99, desc: "Pão francês, carne bovina, bacon, presunto, muçarela, alface e tomate." },
        { id: "pf2", foto: "assets/fotos/pf2.webp", nome: "Sanduíche de frango", preco: 18.99, desc: "Pão francês, frango, bacon, presunto, muçarela, alface e tomate." }
      ]
    },
    {
      id: "hamburguer",
      foto: "assets/fotos/cat-hamburguer.webp",
      nome: "Hambúrguer artesanal",
      itens: [
        { id: "h09", foto: "assets/fotos/h09.webp", n: "09", nome: "X-hambúrguer", preco: 22.0, desc: "Pão, 2 hambúrgueres, presunto e muçarela." },
        { id: "h10", foto: "assets/fotos/h10.webp", n: "10", nome: "X-hambúrguer dog", preco: 22.0, desc: "Pão, 2 hambúrgueres, presunto, muçarela e salsicha." },
        { id: "h11", foto: "assets/fotos/h11.webp", n: "11", nome: "X-hambúrguer salada", preco: 23.0, desc: "Pão, 2 hambúrgueres, presunto, muçarela, alface, tomate e batata palha." },
        { id: "h12", foto: "assets/fotos/h12.webp", n: "12", nome: "X-hambúrguer tudo", preco: 23.0, desc: "Pão, 2 hambúrgueres, presunto, muçarela, bacon, ovo, salsicha, milho, alface, tomate e batata palha." },
        { id: "h13", foto: "assets/fotos/h13.webp", n: "13", nome: "X-moda La Casa", preco: 33.0, desc: "Pão, 2 hambúrgueres, carne bovina, filé de frango, 2 salsichas, presunto, muçarela, bacon, ovo, milho, alface, tomate e batata palha." },
        { id: "h14", foto: "assets/fotos/h14.webp", nome: "X-búrguer cheddar", preco: 22.99, desc: "Pão, hambúrguer artesanal de 150 g, bacon, muçarela, cheddar, alface e tomate. Acompanha uma pitchulinha de 250 ml." }
      ]
    },
    {
      id: "espetos",
      foto: "assets/fotos/cat-espetos.webp",
      nome: "Espetos",
      itens: [
        {
          id: "esp", nome: "Espetinho", preco: 10.0, desc: "Escolha o sabor:",
          sabores: ["Carne bovina", "Tulipa de frango", "Almôndega com bacon", "Linguiça", "Queijo com bacon", "Franbacon"]
        }
      ]
    },
    {
      id: "macarrao",
      foto: "assets/fotos/cat-macarrao.webp",
      nome: "Na chapa",
      itens: [
        { id: "mc1", foto: "assets/fotos/mc1.webp", nome: "Macarrão à moda", preco: 28.0, desc: "Espaguete, frango, bacon, milho, muçarela, molho vermelho e molho branco." },
        { id: "mc2", foto: "assets/fotos/mc2.webp", nome: "Macarrão à bolonhesa", preco: 27.0, desc: "Espaguete, carne moída, bacon, milho, muçarela e molho vermelho." },
        { id: "mc3", foto: "assets/fotos/mc3.webp", nome: "Macarrão ao alho e óleo", preco: 27.0, desc: "Espaguete, frango, bacon, milho, alho frito e muçarela." },
        { id: "mxd", foto: "assets/fotos/mxd.webp", nome: "Mexidão", preco: 27.0, desc: "Arroz, feijão, farinha, milho, couve, cenoura, calabresa, ovo, bacon, filé de frango, cebola e cebolinha." }
      ]
    },
    {
      id: "porcoes",
      foto: "assets/fotos/cat-porcoes.webp",
      nome: "Porções",
      itens: [
        { id: "pc1", foto: "assets/fotos/pc1.webp", nome: "Calabresa acebolada", tamanhos: [{ nome: "Média", preco: 30.0 }, { nome: "Grande", preco: 45.0 }] },
        { id: "pc2", foto: "assets/fotos/pc2.webp", nome: "Batata frita", tamanhos: [{ nome: "Média", preco: 25.0 }, { nome: "Grande", preco: 35.0 }] },
        { id: "pc3", foto: "assets/fotos/pc3.webp", nome: "Torresmo", tamanhos: [{ nome: "Média", preco: 35.0 }, { nome: "Grande", preco: 45.0 }] },
        { id: "pc4", foto: "assets/fotos/pc4.webp", nome: "Alcatra na chapa com fritas", preco: 75.0, desc: "400 g de alcatra e batata frita." }
      ]
    },
    {
      id: "pizzas",
      foto: "assets/fotos/cat-pizzas.webp",
      nome: "Pizzas",
      nota: "Todas com borda recheada de cheddar ou catupiry.",
      escolha: { titulo: "Borda recheada", opcoes: ["Cheddar", "Catupiry"] },
      itens: [
        { id: "pz1", foto: "assets/fotos/pz1.webp", nome: "À moda La Casa", desc: "Molho, muçarela, presunto, calabresa, frango, catupiry, batata palha e orégano.", tamanhos: [{ nome: "Brotinho", preco: 28.0 }, { nome: "Média", preco: 55.0 }] },
        { id: "pz2", foto: "assets/fotos/pz2.webp", nome: "Portuguesa", desc: "Molho, muçarela, presunto, azeitona, calabresa, cebola, ovo e orégano.", tamanhos: [{ nome: "Brotinho", preco: 28.0 }, { nome: "Média", preco: 55.0 }] },
        { id: "pz3", foto: "assets/fotos/pz3.webp", nome: "Calabresa", desc: "Molho, muçarela, presunto, calabresa, cebola, palmito e orégano.", tamanhos: [{ nome: "Brotinho", preco: 28.0 }, { nome: "Média", preco: 55.0 }] },
        { id: "pz4", foto: "assets/fotos/pz4.webp", nome: "Franbacon", desc: "Molho, muçarela, presunto, frango, bacon, tomate, cebola, azeitona e orégano.", tamanhos: [{ nome: "Brotinho", preco: 28.0 }, { nome: "Média", preco: 55.0 }] }
      ]
    },
    {
      id: "bebidas",
      foto: "assets/fotos/cat-bebidas.webp",
      nome: "Bebidas",
      nota: "Cervejas: consulte os preços no WhatsApp.",
      itens: [
        { id: "bb", foto: "assets/fotos/bb.webp", nome: "Refrigerante", tamanhos: [{ nome: "Lata 350 ml", preco: 5.0 }, { nome: "600 ml", preco: 8.0 }, { nome: "1 L", preco: 10.0 }, { nome: "2 L", preco: 13.0 }] }
      ]
    },
    {
      id: "adicionais",
      foto: "assets/fotos/cat-adicionais.webp",
      nome: "Adicionais",
      nota: "Para colocar no seu lanche. Diga em qual nas observações do pedido.",
      compacto: true,
      itens: [
        { id: "ad1", nome: "Hambúrguer artesanal", preco: 9.0 },
        { id: "ad2", nome: "Bacon", preco: 9.0 },
        { id: "ad3", nome: "Calabresa", preco: 5.0 },
        { id: "ad4", nome: "Cheddar", preco: 5.0 },
        { id: "ad5", nome: "Ovo", preco: 4.0 },
        { id: "ad6", nome: "Salsicha", preco: 4.0 },
        { id: "ad7", nome: "Presunto", preco: 4.0 },
        { id: "ad8", nome: "Muçarela", preco: 4.0 }
      ]
    }
  ]
};
