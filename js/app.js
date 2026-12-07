/* La Casa da Marmita: cardápio, comanda, horários e a cena da abertura.
   Os dados ficam em js/cardapio.js. */
(() => {
  "use strict";
  const D = window.CASA;
  if (!D) return;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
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
      if (a.min >= emMin(abre) && a.min < emMin(fecha)) return { aberto: true, texto: `Aberto agora, até ${fecha}` };
    }
    for (let i = 0; i < 8; i++) {
      const d = (a.dia + i) % 7;
      for (const [abre] of D.horarios[d] || []) {
        if (i === 0 && emMin(abre) <= a.min) continue;
        const quando = i === 0 ? "hoje" : i === 1 ? "amanhã" : DIAS_CURTOS[d];
        return { aberto: false, texto: `Fechado agora. Abre ${quando} às ${abre}` };
      }
    }
    return { aberto: false, texto: "" };
  }
  function pintaHorario() {
    const s = situacao();
    const st = $("[data-status]");
    if (st) { st.textContent = s.texto; st.classList.toggle("aberto", s.aberto); }
    const hoje = agora().dia;
    $$("[data-horas] tr").forEach((tr) => {
      const eHoje = +tr.dataset.d === hoje;
      tr.classList.toggle("hoje", eHoje);
      if (eHoje && !$(".tag-hoje", tr)) tr.firstElementChild.insertAdjacentHTML("beforeend", '<span class="tag-hoje">hoje</span>');
    });
    const av = $("[data-fechado]");
    if (av) { av.hidden = s.aberto; av.textContent = s.aberto ? "" : `${s.texto}. Pode enviar: o pedido é visto quando a casa abrir.`; }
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

  function adiciona(linha, botao) {
    const ja = comanda.find((l) => l.id === linha.id);
    if (ja) ja.q += 1; else comanda.push({ ...linha, q: 1 });
    salva(); pintaComanda();
    if (botao) {
      botao.classList.add("foi");
      const uso = $("use", botao);
      if (uso) uso.setAttribute("href", "#ic-ok");
      clearTimeout(botao._t);
      botao._t = setTimeout(() => { botao.classList.remove("foi"); if (uso) uso.setAttribute("href", "#ic-mais"); }, 900);
    }
    $$("[data-cont]").forEach((c) => { c.classList.remove("pulo"); void c.offsetWidth; c.classList.add("pulo"); });
    avisa(`${linha.nome} entrou na comanda`);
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
    const bt = $("[data-barra-total]");
    if (bt) { bt.hidden = n === 0; bt.textContent = n ? `${n} ${n === 1 ? "item" : "itens"}, ${brl(subtotal())}` : ""; }

    const ul = $("[data-linhas]");
    ul.innerHTML = "";
    comanda.forEach((l) => {
      const li = el("li", { class: "linha" }, `
        <span class="linha-nome">${esc(l.nome)}</span>
        <span class="linha-preco">${brl(l.q * l.preco)}</span>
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
    $("[data-total]").textContent = brl(subtotal() + taxa());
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

  // "Pedir pelo WhatsApp": com itens abre a comanda; sem itens vai direto para a conversa.
  $$("[data-pedir]").forEach((a) => a.addEventListener("click", (e) => {
    if (qtd() > 0) { e.preventDefault(); pintaHorario(); dlg.showModal(); }
  }));

  /* ------------------------------------------------------------------ *
   * Cardápio
   * ------------------------------------------------------------------ */
  const escolhas = {}; // ex.: borda da pizza
  function miniatura(item) {
    return `<span class="miniatura">${item.foto ? `<img src="${esc(item.foto)}" alt="" loading="lazy" width="104" height="104">` : ""}</span>`;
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
        const num = it.n ? `<span class="item-n">${esc(it.n)}</span>` : "";
        const rotuloBase = (it.n ? `${it.n}. ` : "") + it.nome;
        if (cat.compacto) {
          return `<li class="item"><p class="item-nome">${esc(it.nome)}</p><span class="preco">${brl(it.preco)}</span>${btnMais({ id: it.id, nome: `Adicional: ${it.nome}`, preco: it.preco }, it.nome)}</li>`;
        }
        let h = `<li class="item">${miniatura(it)}<div><p class="item-nome">${num}${esc(it.nome)}</p>${it.desc ? `<p class="item-desc">${esc(it.desc)}</p>` : ""}</div>`;
        if (it.tamanhos) {
          h += `<div class="variantes">` + it.tamanhos.map((t) => {
            const d = { id: `${it.id}:${t.nome}`, base: it.nome, tam: t.nome, preco: t.preco, cat: cat.id };
            return `<div class="variante"><span>${esc(t.nome)}</span><span class="preco">${brl(t.preco)}</span>${btnMais(d, `${it.nome}, ${t.nome}`)}</div>`;
          }).join("") + `</div>`;
        } else if (it.sabores) {
          h += `<div class="item-preco"><span class="preco">${brl(it.preco)}</span></div><div class="sabores">` + it.sabores.map((s) => {
            const d = { id: `${it.id}:${s}`, nome: `${it.nome} de ${s.toLowerCase()}`, preco: it.preco };
            return `<button type="button" class="sabor" data-add='${esc(JSON.stringify(d))}' aria-label="Adicionar ${esc(d.nome)}">${esc(s)}${icone("ic-mais")}</button>`;
          }).join("") + `</div>`;
        } else {
          h += `<div class="item-preco"><span class="preco">${brl(it.preco)}</span>${btnMais({ id: it.id, nome: rotuloBase, preco: it.preco }, it.nome)}</div>`;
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
      if (!b) return;
      const d = JSON.parse(b.dataset.add);
      if (d.base) {
        const esc2 = escolhas[d.cat];
        if (d.cat === "pizzas") {
          d.nome = `Pizza ${d.base}, ${d.tam.toLowerCase()}, borda de ${esc2.toLowerCase()}`;
          d.id += `:${esc2}`;
        } else {
          d.nome = `${d.base}, ${d.tam.charAt(0).toLowerCase() + d.tam.slice(1)}`;
        }
      }
      adiciona({ id: d.id, nome: d.nome, preco: d.preco }, b);
    });

    // marca a categoria que está na tela
    const links = $$("a", trilho);
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((ents) => {
        ents.forEach((en) => {
          if (!en.isIntersecting) return;
          links.forEach((a) => {
            const on = a.getAttribute("href") === `#${en.target.id}`;
            if (on) { a.setAttribute("aria-current", "true"); a.scrollIntoView({ block: "nearest", inline: "center", behavior: reduzido ? "auto" : "smooth" }); }
            else a.removeAttribute("aria-current");
          });
        });
      }, { rootMargin: "-30% 0px -65% 0px" });
      $$(".cat", alvo).forEach((s) => io.observe(s));
    }
  }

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
      `<li><span>${esc(it.nome)}</span><b>${brl(it.preco)}</b>${btnMais({ id: it.id, nome: it.nome, preco: it.preco }, it.nome)}</li>`).join("");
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
    const titulo = $(".titulo"), intro = $(".intro"), painel = $("#do-dia"), rolar = $(".rolar");
    raiz.classList.add("mov");

    const lerp = (a, b, t) => a + (b - a) * t;
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const faixa = (p, a, b) => clamp((p - a) / (b - a));
    const suave = (t) => t * t * (3 - 2 * t);
    const sai = (t) => 1 - Math.pow(1 - t, 3);

    // quadros-chave: p (progresso), x e y (fração da cena), s (escala), rx (inclinação) e rz (giro), em graus
    const Q = {
      largo: [
        { p: 0, x: 0.69, y: 0.62, s: 1, rx: 34, rz: -14 },
        { p: 0.25, x: 0.6, y: 0.58, s: 1.04, rx: 26, rz: 48 },
        { p: 0.5, x: 0.5, y: 0.55, s: 1.12, rx: 12, rz: 128 },
        { p: 0.72, x: 0.5, y: 0.54, s: 1.2, rx: 0, rz: 180 },
        { p: 0.88, x: 0.3, y: 0.55, s: 0.84, rx: 0, rz: 180 },
        { p: 1, x: 0.3, y: 0.55, s: 0.84, rx: 0, rz: 180 }
      ],
      estreito: [
        { p: 0, x: 0.5, y: 0.6, s: 1, rx: 34, rz: -12 },
        { p: 0.25, x: 0.5, y: 0.56, s: 1.02, rx: 26, rz: 44 },
        { p: 0.5, x: 0.5, y: 0.5, s: 1.08, rx: 12, rz: 128 },
        { p: 0.72, x: 0.5, y: 0.46, s: 1.14, rx: 0, rz: 180 },
        { p: 0.88, x: 0.5, y: 0.23, s: 0.7, rx: 0, rz: 180 },
        { p: 1, x: 0.5, y: 0.23, s: 0.7, rx: 0, rz: 180 }
      ]
    };
    function quadro(lista, p) {
      let i = 0;
      while (i < lista.length - 2 && p > lista[i + 1].p) i++;
      const a = lista[i], b = lista[i + 1];
      const t = suave(faixa(p, a.p, b.p));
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
        base = Math.min(alvo, (vao * 1.18) / 0.703) / 1000;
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
      p += (alvoP - p) * 0.14;
      cx += (px - cx) * 0.08; cy += (py - cy) * 0.08;
      const parado = Math.abs(alvoP - p) < 0.0004 && Math.abs(px - cx) < 0.002 && Math.abs(py - cy) < 0.002;
      if (parado) p = alvoP;
      pinta();
      if (parado) rodando = false; else requestAnimationFrame(passo);
    }
    function pinta() {
      const q = quadro(largo ? Q.largo : Q.estreito, p);
      pose.style.transform = `translate3d(${(q.x * W).toFixed(1)}px, ${(q.y * H).toFixed(1)}px, 0) scale(${(q.s * base).toFixed(4)})`;
      marmita.style.transform = `rotateX(${(q.rx - cy * 4).toFixed(2)}deg) rotateY(${(cx * 5).toFixed(2)}deg) rotateZ(${q.rz.toFixed(2)}deg)`;

      // tampa: levanta, desliza para fora e some
      const abre = suave(faixa(p, 0.12, 0.4));
      tampa.style.transform = `translate3d(${(abre * 62).toFixed(2)}%, ${(-abre * 96).toFixed(2)}%, 0) rotate(${(abre * -38).toFixed(2)}deg) scale(${(1 + abre * 0.2).toFixed(3)})`;
      tampa.style.opacity = (1 - faixa(p, 0.27, 0.4)).toFixed(3);
      tampa.style.visibility = abre >= 1 ? "hidden" : "visible";

      const t1 = faixa(p, 0.04, 0.26);
      titulo.style.opacity = lerp(1, 0.08, t1).toFixed(3);
      titulo.style.transform = `translate3d(0, ${(-t1 * 26).toFixed(1)}px, 0)`;
      const t2 = faixa(p, 0.01, 0.1);
      intro.style.opacity = (1 - t2).toFixed(3);
      intro.style.transform = `translate3d(0, ${(t2 * 18).toFixed(1)}px, 0)`;
      intro.style.visibility = t2 >= 1 ? "hidden" : "visible";
      if (rolar) rolar.style.opacity = (1 - faixa(p, 0.01, 0.06)).toFixed(3);

      const e = sai(faixa(p, 0.74, 0.9));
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

  /* ------------------------------------------------------------------ */
  montaDoDia();
  montaCardapio();
  pintaComanda();
  pintaHorario();
  setInterval(pintaHorario, 60000);
  if (!reduzido) cena();
})();
