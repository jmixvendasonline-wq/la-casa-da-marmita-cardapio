# Gera a seção "Cardápio completo" a partir das artes da casa e encaixa no index.html.
import html, re
C = [
 ("marmitas", "Marmitas", "Almoço, de segunda a sexta, das 11:00 às 13:30. O cardápio muda todo dia: pergunte o de hoje pelo WhatsApp.", [
   ("", "Marmitex Slim", "", "17,99"), ("", "Marmitex Padrão", "", "19,99"), ("", "Prato Feito", "", "22,00")]),
 ("lanches", "Lanches", "", [
   ("01", "X-churrasco", "Pão, carne bovina, presunto e muçarela.", "21,00"),
   ("02", "X-churrasco bacon", "Pão, carne bovina, presunto, muçarela, bacon e ovo.", "22,00"),
   ("03", "X-churrasco com bacon e salada", "Pão, carne bovina, presunto, muçarela, bacon, milho, alface, tomate e batata palha.", "23,00"),
   ("04", "X-churrasco tudo", "Pão, carne bovina, presunto, muçarela, bacon, ovo, salsicha, hambúrguer, milho, alface, tomate e batata palha.", "28,00"),
   ("05", "X-frango bacon", "Pão, filé de frango, presunto, muçarela, bacon e ovo.", "22,00"),
   ("06", "X-frango egg", "Pão, filé de frango, presunto, muçarela, bacon, ovo, alface, tomate e batata palha.", "23,00"),
   ("07", "X-frango salada", "Pão, filé de frango, presunto, muçarela, bacon, milho, ovo, alface, tomate e batata palha.", "23,00"),
   ("08", "X-frango tudo", "Pão, filé de frango, presunto, muçarela, bacon, ovo, salsicha, milho, alface, tomate e batata palha.", "28,00"),
   ("", "Sanduíche no pão francês, de carne", "Pão francês, carne bovina, bacon, presunto, muçarela, alface e tomate.", "21,99"),
   ("", "Sanduíche no pão francês, de frango", "Pão francês, frango, bacon, presunto, muçarela, alface e tomate.", "18,99")]),
 ("hamburguer", "Hambúrguer artesanal", "", [
   ("09", "X-hambúrguer", "Pão, 2 hambúrgueres, presunto e muçarela.", "22,00"),
   ("10", "X-hambúrguer dog", "Pão, 2 hambúrgueres, presunto, muçarela e salsicha.", "22,00"),
   ("11", "X-hambúrguer salada", "Pão, 2 hambúrgueres, presunto, muçarela, alface, tomate e batata palha.", "23,00"),
   ("12", "X-hambúrguer tudo", "Pão, 2 hambúrgueres, presunto, muçarela, bacon, ovo, salsicha, milho, alface, tomate e batata palha.", "23,00"),
   ("13", "X-moda lá casa", "Pão, 2 hambúrgueres, carne bovina, filé de frango, 2 salsichas, presunto, muçarela, bacon, ovo, milho, alface, tomate e batata palha.", "33,00"),
   ("", "X-búrguer cheddar", "Pão, hambúrguer artesanal de 150 g, bacon, muçarela, cheddar, alface e tomate. Acompanha uma pitchulinha de 250 ml.", "22,99")]),
 ("pizzas", "Pizzas", "Todas com borda recheada de cheddar ou catupiry. Brotinho R$ 28,00 e média R$ 55,00, em qualquer sabor.", [
   ("", "À moda La Casa", "Molho, muçarela, presunto, calabresa, frango, catupiry, batata palha e orégano.", ""),
   ("", "Portuguesa", "Molho, muçarela, presunto, azeitona, calabresa, cebola, ovo e orégano.", ""),
   ("", "Calabresa", "Molho, muçarela, presunto, calabresa, cebola, palmito e orégano.", ""),
   ("", "Franbacon", "Molho, muçarela, presunto, frango, bacon, tomate, cebola, azeitona e orégano.", "")]),
 ("espetos", "Espetinhos", "Cada espetinho sai por R$ 10,00.", [
   ("", "Carne bovina", "", "10,00"), ("", "Tulipa de frango", "", "10,00"), ("", "Almôndega com bacon", "", "10,00"),
   ("", "Linguiça", "", "10,00"), ("", "Queijo com bacon", "", "10,00"), ("", "Franbacon", "", "10,00")]),
 ("chapa", "Na chapa", "", [
   ("", "Macarrão à moda", "Espaguete, frango, bacon, milho, muçarela, molho vermelho e molho branco.", "28,00"),
   ("", "Macarrão à bolonhesa", "Espaguete, carne moída, bacon, milho, muçarela e molho vermelho.", "27,00"),
   ("", "Macarrão ao alho e óleo", "Espaguete, frango, bacon, milho, alho frito e muçarela.", "27,00"),
   ("", "Mexidão", "Arroz, feijão, farinha, milho, couve, cenoura, calabresa, ovo, bacon, filé de frango, cebola e cebolinha.", "27,00")]),
 ("porcoes", "Porções", "", [
   ("", "Batata frita", "Média ou grande.", "25,00 / 35,00"),
   ("", "Calabresa acebolada", "Média ou grande.", "30,00 / 45,00"),
   ("", "Torresmo", "Média ou grande.", "35,00 / 45,00"),
   ("", "Alcatra na chapa com fritas", "400 g de alcatra e batata frita.", "75,00")]),
 ("bebidas", "Bebidas", "Cervejas: consulte os preços.", [
   ("", "Refrigerante 2 litros", "", "13,00"), ("", "Refrigerante 1 litro", "", "10,00"),
   ("", "Refrigerante 600 ml", "", "8,00"), ("", "Refrigerante lata 350 ml", "", "5,00")]),
 ("adicionais", "Adicionais", "Para turbinar o lanche.", [
   ("", "Hambúrguer artesanal", "", "9,00"), ("", "Bacon", "", "9,00"), ("", "Calabresa", "", "5,00"), ("", "Cheddar", "", "5,00"),
   ("", "Ovo", "", "4,00"), ("", "Salsicha", "", "4,00"), ("", "Presunto", "", "4,00"), ("", "Muçarela", "", "4,00")]),
]
e = html.escape
o = ['  <!-- CARDÁPIO COMPLETO (gerado por tools/cardapio.py a partir das artes da casa) -->',
     '  <section class="cardapio" id="cardapio">',
     '    <header class="cabeca">',
     '      <h2 class="titulo">Cardápio completo</h2>',
     '      <p>Escolha por aqui e peça pelo WhatsApp. Os lanches têm número: é só dizer qual.</p>',
     '    </header>',
     '    <div class="abas" role="tablist" aria-label="Categorias do cardápio">']
for i, (cid, nome, _, _) in enumerate(C):
    o.append(f'      <button class="aba" role="tab" id="aba-{cid}" aria-controls="painel-{cid}" aria-selected="{"true" if i == 1 else "false"}">{e(nome)}</button>')
o.append('    </div>')
total = 0
for cid, nome, nota, itens in C:
    o.append(f'    <div class="painel" role="tabpanel" id="painel-{cid}" aria-labelledby="aba-{cid}">')
    o.append(f'      <h3 class="painel__nome">{e(nome)}</h3>')
    if nota: o.append(f'      <p class="painel__nota">{e(nota)}</p>')
    o.append('      <ul class="itens">')
    for num, n, d, p in itens:
        total += 1
        nm = (f'<i>{num}</i>' if num else '') + e(n)
        desc = f'<p>{e(d)}</p>' if d else ''
        preco = f'<b>R$ {p}</b>' if p else ''
        o.append(f'        <li><div><h4>{nm}</h4>{desc}</div>{preco}</li>')
    o.append('      </ul>')
    o.append('    </div>')
o += ['    <p class="aviso">Valores das artes da casa em dezembro de 2026 <mark>[CONFIRMAR]</mark>.</p>',
      '    <div class="cardapio__acao"><a class="botao botao--claro" href="https://wa.me/5534991480876?text=Ol%C3%A1!%20Vi%20o%20card%C3%A1pio%20no%20site%20e%20quero%20pedir." target="_blank" rel="noopener"><svg class="ico"><use href="#i-zap"/></svg>Pedir pelo WhatsApp</a></div>',
      '  </section>', '']
bloco = "\n".join(o)
import os; p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'index.html'); s = open(p).read()
s = re.sub(r'  <!-- CARDÁPIO COMPLETO.*?</section>\n\n', '', s, flags=re.S)
marca = '  <!-- ENTREGA -->'
assert s.count(marca) == 1
s = s.replace(marca, bloco + "\n" + marca)
open(p, 'w').write(s)
print('itens no cardápio:', total)
