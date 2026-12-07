# DESIGN.md — La Casa da Marmita

**Ideia central:** a casa abre duas vezes por dia. A abertura conta esse dia em cinco etapas presas na tela: a casa, o almoço, os tamanhos da marmita, o lanche e a pizza. O prato gira com o scroll.

## Cores
| Nome | Hex | Uso |
| --- | --- | --- |
| Carvão | `#160504` | Fundo, um preto puxado para o vermelho |
| Brasa | `#2b0c09` | Cartões sobre o fundo |
| Vinho | `#8f150d` | Seção do cardápio completo |
| Farinha | `#f6eddd` | Texto, fundo da seção de horários |
| Fumaça | `#d3bcb0` | Texto de apoio |
| Molho | `#e3291d` | Cor de destaque, tirada da logo: botões, brilho da abertura, fechamento |
| Verde WhatsApp | `#25d366` | Só no botão flutuante |

## Letras
- **Fraunces** (peso 600) nos títulos e nos preços, em caixa normal, entrelinha 0,98.
- **Figtree** no texto, 18 px, entrelinha 1,6.
As duas ficam hospedadas no próprio site.

## Formas
- Nada quadrado: fotos sempre redondas, com um aro fino em volta; cartões e painéis com canto de 28 a 48 px; botões e etiquetas de preço em formato de pílula.
- Seções claras e vermelhas entram com o topo arredondado por cima da anterior.

## Regras
- Ação principal sempre "Chamar no WhatsApp".
- Preço na Fraunces; descrição em texto corrido.
- Movimento só com `transform` e `opacity`, curva `cubic-bezier(.22, .8, .2, 1)`. Tudo desliga com "reduzir movimento".
