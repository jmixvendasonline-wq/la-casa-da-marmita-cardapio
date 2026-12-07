/* La Casa da Marmita: cardápio, comanda, horários e a cena da abertura.
   Os dados ficam em js/cardapio.js. */
(() => {
  "use strict";
  const D = window.CASA;
  if (!D) return;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  // preço para a tela: "R$" pequeno e o valor em destaque
  const rs = (v) => `<span class="rs">R$</span>${v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const el = (tag, attrs = {}, html = "") => {
    const n = document.createElement(tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (html) n.innerHTML = html;
    return n;
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const icone = (id) => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
  const WA = `https://wa.me/${D.whatsapp}`;
  const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------ *
   * Horário (sempre no fuso de Perdizes, MG)
   * ------------------------------------------------------------------ */
  const DIAS_CURTOS = ["dom.", "seg.", "ter.", "qua.", "qui.", "sex.", "sáb."];
  const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  function agora() {
    const p = Object.fromEntries(
      new Intl.DateTimeFormat("en-GB", {
        timeZone: "America/Sao_Paulo", weekday: "short", hour: "2-digit", minute: "2-digit",
        hour12: false, year: "numeric", month: "2-digit", day: "2-digit"
      }).formatToParts(new Date()).map((x) => [x.type, x.value])
    );
    const dia = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
    return { dia, min: (+p.hour % 24) * 60 + +p.minute, iso: `${p.year}-${p.month}-${p.day}` };
  }
  const emMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
  function situacao() {
    const a = agora();
    for (const [abre, fecha] of D.horarios[a.dia] || []) {
      if (a.min >= emMin(abre) && a.min < emMin(fecha)) return { aberto: true, titulo: "Aberto agora", detalhe: `até ${fecha}` };
    }
    for (let i = 0; i < 8; i++) {
      const d = (a.dia + i) % 7;
      for (const [abre] of D.horarios[d] || []) {
        if (i === 0 && emMin(abre) <= a.min) continue;
        const quando = i === 0 ? "hoje" : i === 1 ? "amanhã" : DIAS_CURTOS[d];
        return { aberto: false, titulo: "Fechado agora", detalhe: `abre ${quando} às ${abre}` };
      }
    }
    return { aberto: false, titulo: "", detalhe: "" };
  }
  function pintaHorario() {
    const s = situacao();
    const st = $("[data-status]");
    if (st && s.titulo) {
      st.innerHTML = `<b>${s.titulo}</b><span>${s.detalhe}</span>`;
      st.classList.toggle("aberto", s.aberto);
    }
    const hoje = agora().dia;
    $$("[data-horas] tr").forEach((tr) => {
      const eHoje = +tr.dataset.d === hoje;
      tr.classList.toggle("hoje", eHoje);
      if (eHoje && !$(".tag-hoje", tr)) tr.firstElementChild.insertAdjacentHTML("beforeend", '<span class="tag-hoje">hoje</span>');
    });
    const av = $("[data-fechado]");
    if (av) { av.hidden = s.aberto; av.textContent = s.aberto ? "" : `A casa está fechada agora e ${s.detalhe}. Pode enviar: o pedido é visto quando abrir.`; }
  }

  /* ------------------------------------------------------------------ *
   * Comanda (o pedido)
   * ------------------------------------------------------------------ */
  const CHAVE = "lacasa-comanda-v1";
  let comanda = [];
  try { comanda = JSON.parse(localStorage.getItem(CHAVE) || "[]").filter((l) => l && l.id && l.q > 0); } catch (e) { comanda = []; }
  const salva = () => { try { localStorage.setItem(CHAVE, JSON.stringify(comanda)); } catch (e) { /* sem armazenamento: segue na memória */ } };
  const qtd = () => comanda.reduce((s, l) => s + l.q, 0);
  const subtotal = () => comanda.reduce((s, l) => s + l.q * l.preco, 0);

  const dlg = $("#comanda");
  const form = $("[data-form]");
  const regiao = $("#f-regiao");
  D.entrega.forEach((r) => regiao.append(el("option", { value: r.id }, `${esc(r.nome)} (${brl(r.taxa)})`)));

  const modo = () => (form.elements.modo.value === "retirada" ? "retirada" : "entrega");
  const taxa = () => (modo() === "entrega" ? (D.entrega.find((r) => r.id === regiao.value) || D.entrega[0]).taxa : 0);

  function adiciona(linha, botao, quantos = 1) {
    const ja = comanda.find((l) => l.id === linha.id);
    if (ja) ja.q += quantos; else comanda.push({ ...linha, q: quantos });
    salva(); pintaComanda();
    if (botao) {
      botao.classList.add("foi");
      const uso = $("use", botao);
      if (uso) uso.setAttribute("href", "#ic-ok");
      clearTimeout(botao._t);
      botao._t = setTimeout(() => { botao.classList.remove("foi"); if (uso) uso.setAttribute("href", "#ic-mais"); }, 900);
    }
    $$("[data-cont]").forEach((c) => { c.classList.remove("pulo"); void c.offsetWidth; c.classList.add("pulo"); });
    avisa(`${linha.nome} entrou no pedido`);
    mostraAviso(`${quantos > 1 ? quantos + "x " : ""}${linha.nome} adicionado`);
  }
  // aviso rápido com atalho para o pedido; a pessoa segue escolhendo sem sair do cardápio
  const caixaAviso = $("[data-aviso]");
  let tAviso;
  function mostraAviso(texto) {
    $("[data-aviso-texto]").textContent = texto;
    caixaAviso.hidden = true; void caixaAviso.offsetWidth; caixaAviso.hidden = false;
    clearTimeout(tAviso);
    tAviso = setTimeout(() => { caixaAviso.hidden = true; }, 3200);
  }
  function abrePedido() {
    caixaAviso.hidden = true;
    pintaHorario();
    if (!dlg.open) dlg.showModal();
  }
  const vivo = el("p", { class: "so-leitor", "aria-live": "polite" });
  document.body.append(vivo);
  const avisa = (t) => { vivo.textContent = t; };

  function mensagem() {
    const f = form.elements;
    const L = [`*Pedido pelo site* | ${D.nome}`, ""];
    comanda.forEach((l) => L.push(`${l.q}x ${l.nome} (${brl(l.q * l.preco)})`));
    L.push("");
    if (modo() === "entrega") {
      const r = D.entrega.find((x) => x.id === regiao.value) || D.entrega[0];
      L.push(`Itens: ${brl(subtotal())}`, `Entrega (${r.nome}): ${brl(r.taxa)}`);
    }
    L.push(`*Total: ${brl(subtotal() + taxa())}*`, "");
    L.push(modo() === "entrega" ? `Entrega em: ${f.endereco.value.trim()}` : "Vou retirar no local");
    if (f.nome.value.trim()) L.push(`Nome: ${f.nome.value.trim()}`);
    if (f.obs.value.trim()) L.push(`Observações: ${f.obs.value.trim()}`);
    return L.join("\n");
  }

  function pintaComanda() {
    const n = qtd();
    $$("[data-cont]").forEach((c) => { c.hidden = n === 0; c.textContent = n; });
    $$("[data-pedir-rotulo]").forEach((r) => { r.textContent = n ? "Ver pedido" : "Pedir pelo WhatsApp"; });
    $("[data-mais-itens]").hidden = n === 0;
    const bt = $("[data-barra-total]");
    if (bt) { bt.hidden = n === 0; bt.textContent = n ? `${n} ${n === 1 ? "item" : "itens"}, ${brl(subtotal())}` : ""; }

    const ul = $("[data-linhas]");
    ul.innerHTML = "";
    comanda.forEach((l) => {
      const li = el("li", { class: "linha" }, `
        <span class="linha-nome">${esc(l.nome)}</span>
        <span class="linha-preco">${rs(l.q * l.preco)}</span>
        <span class="passo">
          <button type="button" data-menos="${esc(l.id)}" aria-label="Tirar um: ${esc(l.nome)}">${icone("ic-menos")}</button>
          <output aria-label="Quantidade">${l.q}</output>
          <button type="button" data-mais="${esc(l.id)}" aria-label="Mais um: ${esc(l.nome)}">${icone("ic-mais")}</button>
        </span>
        <span class="linha-unit">${l.q > 1 ? brl(l.preco) + " cada" : ""}</span>`);
      ul.append(li);
    });
    const vazio = n === 0;
    $("[data-vazia]").hidden = !vazio;
    form.hidden = vazio;
    $("[data-pe]").hidden = vazio;
    const ent = modo() === "entrega";
    $$("[data-so-entrega]").forEach((c) => (c.hidden = !ent));
    $("[data-linha-taxa]").hidden = !ent;
    $("[data-sub]").textContent = brl(subtotal());
    $("[data-taxa]").textContent = brl(taxa());
    $("[data-total]").innerHTML = rs(subtotal() + taxa());
    $("[data-enviar]").href = `${WA}?text=${encodeURIComponent(mensagem())}`;
  }

  dlg.addEventListener("click", (e) => {
    const mais = e.target.closest("[data-mais]");
    const menos = e.target.closest("[data-menos]");
    if (mais || menos) {
      const id = (mais || menos).dataset[mais ? "mais" : "menos"];
      const l = comanda.find((x) => x.id === id);
      if (!l) return;
      l.q += mais ? 1 : -1;
      comanda = comanda.filter((x) => x.q > 0);
      salva(); pintaComanda();
      const volta = $(`[data-${mais ? "mais" : "menos"}="${CSS.escape(id)}"]`, dlg) || $(".fechar", dlg);
      volta.focus();
      return;
    }
    if (e.target === dlg) dlg.close(); // clique fora da folha
  });
  $$("[data-fechar]").forEach((b) => b.addEventListener("click", () => dlg.close()));
  $("[data-abrir-pedido]").addEventListener("click", abrePedido);
  form.addEventListener("input", () => {
    const end = form.elements.endereco;
    if (end.value.trim()) { end.removeAttribute("aria-invalid"); $("#f-end-erro").hidden = true; }
    pintaComanda();
  });
  form.addEventListener("submit", (e) => e.preventDefault());
  $("[data-enviar]").addEventListener("click", (e) => {
    const end = form.elements.endereco;
    if (modo() === "entrega" && !end.value.trim()) {
      e.preventDefault();
      end.setAttribute("aria-invalid", "true");
      $("#f-end-erro").hidden = false;
      end.focus();
    }
  });
  $("[data-ir-cardapio]").addEventListener("click", () => { dlg.close(); location.hash = "#cardapio"; });

  // Botão principal: sem itens leva ao cardápio; com itens abre o pedido.
  // O WhatsApp só abre no "Enviar pedido", dentro do pedido.
  $$("[data-pedir]").forEach((a) => a.addEventListener("click", (e) => {
    if (qtd() > 0) { e.preventDefault(); abrePedido(); }
  }));

  /* ------------------------------------------------------------------ *
   * Cardápio
   * ------------------------------------------------------------------ */
  const escolhas = {}; // ex.: borda da pizza
  const ITENS = {};    // id do item -> { it, cat }
  const minuscula = (t) => t.charAt(0).toLowerCase() + t.slice(1);

  // monta a linha do pedido (id, nome e preço) a partir do item e das opções escolhidas
  function linhaDe(it, cat, op = {}) {
    let id = it.id, nome = (it.n ? `${it.n}. ` : "") + it.nome, preco = it.preco;
    if (cat.compacto) nome = `Adicional: ${it.nome}`;
    if (it.tamanhos) {
      const t = it.tamanhos[op.t || 0];
      id += `:${t.nome}`; preco = t.preco;
      nome = `${cat.id === "pizzas" ? "Pizza " : ""}${it.nome}, ${minuscula(t.nome)}`;
    }
    if (it.sabores) {
      const sb = it.sabores[op.s || 0];
      id += `:${sb}`; nome = `${it.nome} de ${sb.toLowerCase()}`;
    }
    if (cat.escolha) {
      const e = op.e || escolhas[cat.id];
      id += `:${e}`; nome += `, ${cat.id === "pizzas" ? "borda de " : ""}${e.toLowerCase()}`;
    }
    return { id, nome, preco };
  }
  const btnMais = (dados, rotulo) =>
    `<button type="button" class="mais" data-add='${esc(JSON.stringify(dados))}' aria-label="Adicionar ${esc(rotulo)}">${icone("ic-mais")}</button>`;

  function montaCardapio() {
    const alvo = $("[data-cardapio]");
    const trilho = $("[data-cats]");
    D.categorias.forEach((cat) => {
      trilho.append(el("a", { href: `#cat-${cat.id}` }, esc(cat.nome)));
      const sec = el("section", { class: "cat", id: `cat-${cat.id}`, "aria-labelledby": `cat-${cat.id}-t` });
      let cab = `<h3 id="cat-${cat.id}-t">${esc(cat.nome)}</h3>`;
      if (cat.foto) cab += `<div class="cat-foto"><img src="${esc(cat.foto)}" alt="" loading="lazy" width="720" height="900"></div>`;
      if (cat.nota) cab += `<p class="cat-nota">${esc(cat.nota)}</p>`;
      if (cat.escolha) {
        escolhas[cat.id] = cat.escolha.opcoes[0];
        cab += `<fieldset class="escolha" data-escolha="${cat.id}"><legend>${esc(cat.escolha.titulo)}</legend>` +
          cat.escolha.opcoes.map((o, i) => `<label><input type="radio" name="esc-${cat.id}" value="${esc(o)}"${i ? "" : " checked"}><span>${esc(o)}</span></label>`).join("") +
          `</fieldset>`;
      }
      const itens = cat.itens.map((it) => {
        ITENS[it.id] = { it, cat };
        const num = it.n ? `<span class="item-n">${esc(it.n)}</span>` : "";
        if (cat.compacto) {
          return `<li class="item"><button type="button" class="item-abre" data-ver="${esc(it.id)}"><span class="item-nome">${esc(it.nome)}</span></button><span class="preco">${rs(it.preco)}</span>${btnMais({ i: it.id }, it.nome)}</li>`;
        }
        let h = `<li class="item"><button type="button" class="item-abre" data-ver="${esc(it.id)}" aria-label="Ver fotos e detalhes: ${esc(it.nome)}">
          <span class="miniatura">${it.foto ? `<img src="${esc(it.foto)}" alt="" loading="lazy" width="104" height="104">` : ""}</span>
          <span class="item-texto"><span class="item-nome">${num}${esc(it.nome)}</span>${it.desc ? `<span class="item-desc">${esc(it.desc)}</span>` : ""}<span class="item-ver">Ver fotos e detalhes</span></span></button>`;
        if (it.tamanhos) {
          h += `<div class="variantes">` + it.tamanhos.map((t, k) =>
            `<div class="variante"><span>${esc(t.nome)}</span><span class="preco">${rs(t.preco)}</span>${btnMais({ i: it.id, t: k }, `${it.nome}, ${t.nome}`)}</div>`).join("") + `</div>`;
        } else if (it.sabores) {
          h += `<div class="item-preco"><span class="preco">${rs(it.preco)}</span></div><div class="sabores">` + it.sabores.map((sb, k) =>
            `<button type="button" class="sabor" data-add='${esc(JSON.stringify({ i: it.id, s: k }))}' aria-label="Adicionar ${esc(it.nome)} de ${esc(sb.toLowerCase())}">${esc(sb)}${icone("ic-mais")}</button>`).join("") + `</div>`;
        } else {
          h += `<div class="item-preco"><span class="preco">${rs(it.preco)}</span>${btnMais({ i: it.id }, it.nome)}</div>`;
        }
        return h + `</li>`;
      }).join("");
      sec.innerHTML = `<div class="cat-cabeca">${cab}</div><ul class="itens${cat.compacto ? " itens-compactos" : ""}">${itens}</ul>`;
      alvo.append(sec);
    });

    document.addEventListener("change", (e) => {
      const f = e.target.closest("[data-escolha]");
      if (f) escolhas[f.dataset.escolha] = e.target.value;
    });
    document.addEventListener("click", (e) => {
      const b = e.target.closest("[data-add]");
      if (b) {
        const d = JSON.parse(b.dataset.add);
        const { it, cat } = ITENS[d.i];
        adiciona(linhaDe(it, cat, d), b);
        return;
      }
      const v = e.target.closest("[data-ver]");
      if (v) abreProduto(v.dataset.ver);
    });

    // marca a categoria que está na tela. Só o trilho rola de lado: mexer na
    // página aqui (scrollIntoView) brigava com a rolagem de quem está descendo.
    const links = $$("a", trilho);
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((ents) => {
        ents.forEach((en) => {
          if (!en.isIntersecting) return;
          links.forEach((a) => {
            const on = a.getAttribute("href") === `#${en.target.id}`;
            if (on) {
              a.setAttribute("aria-current", "true");
              trilho.scrollTo({ left: a.offsetLeft - trilho.offsetLeft - (trilho.clientWidth - a.offsetWidth) / 2, behavior: reduzido ? "auto" : "smooth" });
            } else a.removeAttribute("aria-current");
          });
        });
      }, { rootMargin: "-30% 0px -65% 0px" });
      $$(".cat", alvo).forEach((sc) => io.observe(sc));
    }
  }

  /* ------------------------------------------------------------------ *
   * Vitrine do produto: fotos, descrição, opções e quantidade
   * ------------------------------------------------------------------ */
  const pdlg = $("#produto");
  const galeria = $("[data-galeria]"), minis = $("[data-galeria-minis]");
  let atual = null; // { it, cat, q }
  function opcoesDoProduto() {
    const f = (nome) => { const m = $(`input[name="${nome}"]:checked`, pdlg); return m ? m.value : undefined; };
    const o = {};
    if (f("p-tam") !== undefined) o.t = +f("p-tam");
    if (f("p-sabor") !== undefined) o.s = +f("p-sabor");
    if (f("p-esc") !== undefined) o.e = f("p-esc");
    return o;
  }
  function pintaProduto() {
    const l = linhaDe(atual.it, atual.cat, opcoesDoProduto());
    $("[data-p-preco]").innerHTML = rs(l.preco);
    $("[data-p-q]").textContent = atual.q;
    $("[data-p-total]").textContent = brl(l.preco * atual.q);
  }
  function marcaFoto(i) { $$("button", minis).forEach((b, k) => (k === i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"))); }
  function abreProduto(id) {
    const reg = ITENS[id];
    if (!reg) return;
    const { it, cat } = reg;
    atual = { it, cat, q: 1 };
    const fotos = [...(it.fotos && it.fotos.length ? it.fotos : it.foto ? [it.foto] : []), ...(cat.foto ? [cat.foto] : [])];
    galeria.innerHTML = fotos.map((f, i) => `<img src="${esc(f)}" alt="${i ? "" : esc(it.nome)}" ${i ? 'loading="lazy"' : ""} width="800" height="800">`).join("");
    minis.innerHTML = fotos.length > 1 ? fotos.map((f, i) => `<button type="button" data-foto="${i}" aria-label="Foto ${i + 1} de ${fotos.length}"><img src="${esc(f)}" alt="" width="60" height="60"></button>`).join("") : "";
    marcaFoto(0);
    $("[data-p-cat]").textContent = cat.nome;
    $("[data-p-nome]").textContent = (it.n ? `${it.n}. ` : "") + it.nome;
    let desc = `<span>${esc(it.desc || (cat.compacto ? "Adicional para colocar no seu lanche. Diga em qual nas observações do pedido." : ""))}</span>`;
    if (it.doDia) {
      const m = D.marmitaDoDia;
      desc += `<ul class="produto-lista">${m.itens.map((t) => `<li>${esc(t)}</li>`).join("")}${m.brinde ? `<li>${esc(m.brinde)}</li>` : ""}</ul>`;
    }
    $("[data-p-desc]").innerHTML = desc;
    const grupo = (titulo, nome, lista) => `<fieldset class="opcao"><legend>${esc(titulo)}</legend><div class="opcao-lista">${lista}</div></fieldset>`;
    let op = "";
    if (it.tamanhos) op += grupo("Tamanho", "p-tam", it.tamanhos.map((t, k) => `<label><input type="radio" name="p-tam" value="${k}"${k ? "" : " checked"}><span>${esc(t.nome)} <small>${brl(t.preco)}</small></span></label>`).join(""));
    if (it.sabores) op += grupo("Sabor", "p-sabor", it.sabores.map((sb, k) => `<label><input type="radio" name="p-sabor" value="${k}"${k ? "" : " checked"}><span>${esc(sb)}</span></label>`).join(""));
    if (cat.escolha) op += grupo(cat.escolha.titulo, "p-esc", cat.escolha.opcoes.map((o) => `<label><input type="radio" name="p-esc" value="${esc(o)}"${o === escolhas[cat.id] ? " checked" : ""}><span>${esc(o)}</span></label>`).join(""));
    $("[data-p-opcoes]").innerHTML = op;
    pintaProduto();
    pdlg.showModal();
    galeria.scrollLeft = 0;
    $(".produto-rola", pdlg).scrollTop = 0;
  }
  pdlg.addEventListener("change", pintaProduto);
  pdlg.addEventListener("click", (e) => {
    if (e.target === pdlg || e.target.closest("[data-fechar-produto]")) { pdlg.close(); return; }
    const f = e.target.closest("[data-foto]");
    if (f) { const i = +f.dataset.foto; galeria.scrollTo({ left: i * galeria.clientWidth, behavior: reduzido ? "auto" : "smooth" }); marcaFoto(i); return; }
    if (e.target.closest("[data-p-mais]")) { atual.q = Math.min(30, atual.q + 1); pintaProduto(); return; }
    if (e.target.closest("[data-p-menos]")) { atual.q = Math.max(1, atual.q - 1); pintaProduto(); return; }
    if (e.target.closest("[data-p-add]")) {
      adiciona(linhaDe(atual.it, atual.cat, opcoesDoProduto()), null, atual.q);
      pdlg.close();
    }
  });
  let tGal;
  galeria.addEventListener("scroll", () => {
    clearTimeout(tGal);
    tGal = setTimeout(() => marcaFoto(Math.round(galeria.scrollLeft / Math.max(1, galeria.clientWidth))), 80);
  }, { passive: true });

  /* ------------------------------------------------------------------ *
   * Cardápio do dia (painel da abertura)
   * ------------------------------------------------------------------ */
  function montaDoDia() {
    const m = D.marmitaDoDia;
    const [a, mes, d] = m.data.split("-").map(Number);
    const sem = DIAS[new Date(Date.UTC(a, mes - 1, d)).getUTCDay()];
    const dataTxt = `${sem}, ${String(d).padStart(2, "0")}/${String(mes).padStart(2, "0")}`;
    $("[data-dia-data]").textContent = `Cardápio de ${dataTxt}`;
    $("[data-dia-itens]").innerHTML = m.itens.map((t) => `<li>${esc(t)}</li>`).join("");
    const extra = $("[data-dia-extra]");
    extra.textContent = m.brinde || ""; extra.hidden = !m.brinde;
    const cat = D.categorias.find((c) => c.id === "marmitex");
    $("[data-dia-tamanhos]").innerHTML = cat.itens.map((it) =>
      `<li><span>${esc(it.nome)}</span><b>${rs(it.preco)}</b>${btnMais({ i: it.id }, it.nome)}</li>`).join("");
    if (m.data !== agora().iso) {
      const av = $("[data-dia-aviso]");
      av.hidden = false;
      av.textContent = "O cardápio muda todo dia. Peça o de hoje pelo WhatsApp.";
    }
  }

  /* ------------------------------------------------------------------ *
   * Abertura: a marmita gira e destampa conforme o scroll
   * ------------------------------------------------------------------ */
  function cena() {
    const raiz = document.documentElement;
    const sec = $(".abertura");
    const pose = $("#pose"), marmita = $("#marmita"), tampa = $("#tampa");
    const sombraTampa = $("#tampa-sombra"), luz = $("#luz");
    const titulo = $(".titulo"), intro = $(".intro"), painel = $("#do-dia"), rolar = $(".rolar");
    const [l1, l2] = $$(".l", titulo);
    const barra = $("#progresso");
    raiz.classList.add("mov");

    const lerp = (a, b, t) => a + (b - a) * t;
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const faixa = (p, a, b) => clamp((p - a) / (b - a));
    const suave = (t) => t * t * (3 - 2 * t);
    const sai = (t) => 1 - Math.pow(1 - t, 3);

    // quadros-chave: p (progresso), x e y (fração da cena), s (escala), rx (inclinação) e rz (giro), em graus
    const Q = {
      largo: [
        { p: 0, x: 0.7, y: 0.6, s: 1, rx: 36, rz: -14 },
        { p: 0.22, x: 0.62, y: 0.57, s: 1.04, rx: 28, rz: 34 },
        { p: 0.46, x: 0.52, y: 0.55, s: 1.1, rx: 14, rz: 104 },
        { p: 0.7, x: 0.48, y: 0.54, s: 1.16, rx: 0, rz: 180 },
        { p: 0.9, x: 0.3, y: 0.55, s: 0.84, rx: 0, rz: 180 },
        { p: 1, x: 0.3, y: 0.55, s: 0.84, rx: 0, rz: 180 }
      ],
      estreito: [
        { p: 0, x: 0.5, y: 0.6, s: 1, rx: 36, rz: -12 },
        { p: 0.22, x: 0.5, y: 0.56, s: 1.02, rx: 28, rz: 34 },
        { p: 0.46, x: 0.5, y: 0.5, s: 1.06, rx: 14, rz: 104 },
        { p: 0.7, x: 0.5, y: 0.45, s: 1.1, rx: 0, rz: 180 },
        { p: 0.9, x: 0.5, y: 0.23, s: 0.7, rx: 0, rz: 180 },
        { p: 1, x: 0.5, y: 0.23, s: 0.7, rx: 0, rz: 180 }
      ]
    };
    function quadro(lista, p) {
      let i = 0;
      while (i < lista.length - 2 && p > lista[i + 1].p) i++;
      const a = lista[i], b = lista[i + 1];
      const t = faixa(p, a.p, b.p); // linear: quem suaviza é o amortecimento do scroll
      const o = {};
      for (const k of ["x", "y", "s", "rx", "rz"]) o[k] = lerp(a[k], b[k], t);
      return o;
    }

    let W = 0, H = 0, base = 1, largo = false, alvoP = 0, p = 0, rodando = false;
    let px = 0, py = 0, cx = 0, cy = 0; // leve resposta ao cursor
    function mede() {
      const c = $(".cena");
      W = c.clientWidth; H = c.clientHeight;
      largo = W >= 900;
      // a foto tem 1000 px de base no CSS; aqui ela ganha o tamanho certo para a tela
      const alvo = largo ? Math.min(W * 0.44, H * 0.7) : Math.min(W * 0.9, H * 0.56);
      base = alvo / 1000;
      if (!largo) {
        // no celular, a marmita fica no espaço entre o título e o texto, seja qual for a altura da tela
        const topo = titulo.offsetTop + titulo.offsetHeight, fim = intro.offsetTop;
        const vao = Math.max(120, fim - topo);
        base = Math.min(alvo, (vao * 1.08) / 0.703) / 1000;
        const meio = clamp((topo + vao / 2) / H, 0.4, 0.64);
        Q.estreito[0].y = meio; Q.estreito[1].y = meio - 0.03;
      }
      le();
    }
    function le() {
      const r = sec.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      alvoP = total > 0 ? clamp(-r.top / total) : 0;
      if (!rodando) { rodando = true; requestAnimationFrame(passo); }
    }
    function passo() {
      p += (alvoP - p) * 0.12;
      cx += (px - cx) * 0.08; cy += (py - cy) * 0.08;
      const parado = Math.abs(alvoP - p) < 0.0004 && Math.abs(px - cx) < 0.002 && Math.abs(py - cy) < 0.002;
      if (parado) p = alvoP;
      pinta();
      if (parado) rodando = false; else requestAnimationFrame(passo);
    }
    function pinta() {
      const q = quadro(largo ? Q.largo : Q.estreito, p);
      barra.style.transform = `scaleX(${p.toFixed(4)})`;
      pose.style.transform = `translate3d(${(q.x * W).toFixed(1)}px, ${(q.y * H).toFixed(1)}px, 0) scale(${(q.s * base).toFixed(4)})`;
      marmita.style.transform = `rotateX(${(q.rx - cy * 4).toFixed(2)}deg) rotateY(${(cx * 5).toFixed(2)}deg) rotateZ(${q.rz.toFixed(2)}deg)`;

      // tampa: primeiro levanta (a sombra aparece embaixo), depois desliza para fora e some
      const lev = suave(faixa(p, 0.06, 0.18));
      const vai = suave(faixa(p, 0.16, 0.42));
      tampa.style.transform = `translate3d(${(vai * 58).toFixed(2)}%, ${(-(lev * 4 + vai * 92)).toFixed(2)}%, 0) rotate(${(vai * -36).toFixed(2)}deg) scale(${(1 + lev * 0.06 + vai * 0.16).toFixed(3)})`;
      tampa.style.opacity = (1 - faixa(p, 0.31, 0.42)).toFixed(3);
      tampa.style.visibility = vai >= 1 ? "hidden" : "visible";
      sombraTampa.style.transform = `translate3d(${(vai * 30).toFixed(2)}%, ${(lev * 2 - vai * 46).toFixed(2)}%, 0) rotate(${(vai * -18).toFixed(2)}deg)`;
      sombraTampa.style.opacity = (lev * 0.55 * (1 - faixa(p, 0.26, 0.4))).toFixed(3);
      luz.style.opacity = lerp(0.5, 1, faixa(p, 0.15, 0.5)).toFixed(3);

      // o título abre espaço: as duas linhas se afastam e apagam
      const t1 = faixa(p, 0.03, 0.24);
      titulo.style.opacity = lerp(1, 0.1, t1).toFixed(3);
      l1.style.transform = `translate3d(${(-t1 * 5).toFixed(2)}%, ${(-t1 * 14).toFixed(1)}px, 0)`;
      l2.style.transform = `translate3d(${(t1 * 7).toFixed(2)}%, ${(-t1 * 6).toFixed(1)}px, 0)`;
      const t2 = faixa(p, 0.01, 0.09);
      intro.style.opacity = (1 - t2).toFixed(3);
      intro.style.transform = `translate3d(0, ${(t2 * 18).toFixed(1)}px, 0)`;
      intro.style.visibility = t2 >= 1 ? "hidden" : "visible";
      if (rolar) rolar.style.opacity = (1 - faixa(p, 0.01, 0.06)).toFixed(3);

      const e = sai(faixa(p, 0.72, 0.92));
      painel.style.transform = largo ? `translate3d(${((1 - e) * 130).toFixed(2)}%, 0, 0)` : `translate3d(0, ${((1 - e) * 115).toFixed(2)}%, 0)`;
      painel.style.visibility = e <= 0 ? "hidden" : "visible";
    }

    window.addEventListener("scroll", le, { passive: true });
    window.addEventListener("resize", mede);
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      window.addEventListener("pointermove", (e) => {
        px = (e.clientX / window.innerWidth) * 2 - 1;
        py = (e.clientY / window.innerHeight) * 2 - 1;
        if (!rodando && sec.getBoundingClientRect().bottom > 0) { rodando = true; requestAnimationFrame(passo); }
      }, { passive: true });
    }
    mede();
    p = alvoP; pinta();
  }

  /* ------------------------------------------------------------------ *
   * Vitrine do local: fachada (vista da rua) e mapa
   * ------------------------------------------------------------------ */
  $$("[data-local-aba]").forEach((b) => b.addEventListener("click", () => {
    $$("[data-local-aba]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
    $$("[data-local-quadro]").forEach((q) => q.classList.toggle("on", q.dataset.localQuadro === b.dataset.localAba));
  }));

  /* ------------------------------------------------------------------ */
  montaDoDia();
  montaCardapio();
  pintaComanda();
  pintaHorario();
  setInterval(pintaHorario, 60000);
  if (!reduzido) cena();
})();
