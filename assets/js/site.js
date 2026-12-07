/* LA CASA DA MARMITA — movimento e pequenos comportamentos. Sem bibliotecas. */
(function () {
  "use strict";
  var html = document.documentElement;
  html.classList.add("js");
  var semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function suave(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

  /* ---------- topo ---------- */
  var topo = document.getElementById("topo");
  function marcarTopo() { topo.classList.toggle("rolou", window.scrollY > 24); }
  marcarTopo();
  window.addEventListener("scroll", marcarTopo, { passive: true });

  /* ---------- abertura em cinco etapas ----------
     0 a casa · 1 almoço · 2 tamanhos da marmita · 3 lanche · 4 pizza
     Cada etapa fica parada um bom trecho de scroll antes de passar para a próxima. */
  var cena = document.querySelector(".cena");
  if (cena && !semMovimento) iniciarCena();

  function iniciarCena() {
    html.classList.add("com-cena");
    var palco = cena.querySelector(".cena__palco");
    var figura = cena.querySelector(".figura");
    var prato = cena.querySelector(".camada--prato");
    var lanche = cena.querySelector(".camada--lanche");
    var pizza = cena.querySelector(".camada--pizza");
    var sombra = cena.querySelector(".figura__sombra");
    var brasa = cena.querySelector(".cena__brasa");
    var atos = [].slice.call(cena.querySelectorAll(".ato"));
    var passos = cena.querySelector(".passos");
    var pontos = [].slice.call(passos.children);
    var vagas = { casa: cena.querySelector(".vaga--casa"), esq: cena.querySelector(".vaga--esq"), dir: cena.querySelector(".vaga--dir") };
    var largo = window.matchMedia("(min-width: 900px)");
    var BASE = 800;

    /* onde a figura fica em cada trecho: [progresso, vaga] */
    var ROTA = [[0, "casa"], [0.07, "casa"], [0.18, "esq"], [0.545, "esq"], [0.6, "dir"], [0.76, "dir"], [0.82, "esq"], [1, "esq"]];
    /* quando cada texto aparece e some: [entra de, até, sai de, até] */
    var JANELAS = [[-1, -1, 0.06, 0.115], [0.13, 0.18, 0.3, 0.34], [0.355, 0.4, 0.51, 0.55], [0.6, 0.65, 0.74, 0.78], [0.82, 0.87, 2, 2]];
    var CENTROS = [0, 0.24, 0.45, 0.69, 0.93];
    var LIMITES = [0.12, 0.345, 0.575, 0.8];

    var alvo = 0, p = -1, rodando = false, inicio = 0, curso = 1, pos = {}, etapa = -1;

    function caixa(el, folga) {
      var b = el.getBoundingClientRect(), pb = palco.getBoundingClientRect();
      var lado = Math.min(b.width * folga, b.height);
      return [b.left - pb.left + b.width / 2, b.top - pb.top + b.height / 2, lado];
    }
    function medir() {
      pos.casa = caixa(vagas.casa, largo.matches ? 1 : 1.22);
      pos.esq = caixa(vagas.esq, 1);
      pos.dir = caixa(vagas.dir, 1);
      inicio = cena.getBoundingClientRect().top + window.scrollY;
      curso = Math.max(1, cena.offsetHeight - palco.clientHeight);
      p = -1; ler();
    }
    function lugar(x) {
      for (var i = 0; i < ROTA.length - 1; i++) {
        var a = ROTA[i], b = ROTA[i + 1];
        if (x <= b[0]) {
          var t = suave(a[0], b[0], x), A = pos[a[1]], B = pos[b[1]];
          return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t];
        }
      }
      return pos.esq;
    }
    function ler() {
      alvo = Math.min(1, Math.max(0, (window.scrollY - inicio) / curso));
      if (!rodando) { rodando = true; requestAnimationFrame(quadro); }
    }
    function quadro() {
      if (p < 0) p = alvo;
      p += (alvo - p) * 0.1;
      if (Math.abs(alvo - p) < 0.0003) p = alvo;
      pintar(p);
      if (p !== alvo) requestAnimationFrame(quadro); else rodando = false;
    }
    function camada(el, o, escala, giro) {
      el.style.opacity = o.toFixed(3);
      el.style.transform = "scale(" + escala.toFixed(4) + ") rotate(" + giro.toFixed(2) + "deg)";
    }
    function pintar(x) {
      var g = lugar(x), s = g[2] / BASE;
      figura.style.transform = "translate3d(" + (g[0] - g[2] / 2).toFixed(1) + "px," + (g[1] - g[2] / 2).toFixed(1) + "px,0) scale(" + s.toFixed(4) + ")";

      var saiPrato = suave(0.535, 0.585, x);
      camada(prato, 1 - saiPrato, 1 - 0.14 * saiPrato, x * 520);
      var entraLanche = suave(0.59, 0.645, x), saiLanche = suave(0.75, 0.795, x);
      camada(lanche, entraLanche * (1 - saiLanche), 0.84 + 0.16 * entraLanche - 0.12 * saiLanche, (1 - entraLanche) * -16 + saiLanche * 10);
      var entraPizza = suave(0.805, 0.86, x);
      camada(pizza, entraPizza, 0.84 + 0.16 * entraPizza, (x - 0.8) * 480);
      sombra.style.opacity = Math.max(1 - saiPrato, entraPizza * 0.6).toFixed(3);
      brasa.style.opacity = suave(0.57, 0.66, x).toFixed(3);

      for (var i = 0; i < atos.length; i++) {
        var j = JANELAS[i];
        var o = suave(j[0], j[1], x) * (1 - suave(j[2], j[3], x));
        atos[i].style.opacity = o.toFixed(3);
        atos[i].style.transform = "translate3d(0," + ((1 - o) * 26).toFixed(1) + "px,0)";
        atos[i].style.pointerEvents = o > 0.6 ? "auto" : "none";
      }
      var e = 0; while (e < LIMITES.length && x > LIMITES[e]) e++;
      if (e !== etapa) { etapa = e; pontos.forEach(function (pt, k) { pt.classList.toggle("atual", k === e); }); }
      passos.classList.toggle("ativo", x > 0.1);
    }

    /* teclado: ao focar um link de uma etapa escondida, a cena vai até ela */
    atos.forEach(function (ato, i) {
      ato.addEventListener("focusin", function () {
        if (parseFloat(ato.style.opacity || "1") < 0.6) window.scrollTo(0, inicio + curso * CENTROS[i]);
      });
    });

    window.addEventListener("scroll", ler, { passive: true });
    window.addEventListener("resize", medir);
    window.addEventListener("load", medir);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(medir);
    medir();
  }

  /* ---------- títulos e pratos entram uma vez ---------- */
  var alvos = document.querySelectorAll(".cozinha .cabeca, .prato, .frete__painel, .sobre > *, .fecho__titulo");
  if ("IntersectionObserver" in window && !semMovimento) {
    var olho = new IntersectionObserver(function (itens) {
      itens.forEach(function (it) { if (it.isIntersecting) { it.target.classList.add("visto"); olho.unobserve(it.target); } });
    }, { rootMargin: "0px 0px -10% 0px" });
    alvos.forEach(function (t) { t.classList.add("revela"); olho.observe(t); });
  }

  /* ---------- cardápio: uma categoria por vez ---------- */
  var abas = [].slice.call(document.querySelectorAll(".aba"));
  var faixa = document.querySelector(".abas");
  function abrir(aba, focar) {
    abas.forEach(function (b) {
      var ativa = b === aba;
      b.setAttribute("aria-selected", ativa ? "true" : "false");
      b.tabIndex = ativa ? 0 : -1;
      document.getElementById(b.getAttribute("aria-controls")).hidden = !ativa;
    });
    if (faixa.scrollWidth > faixa.clientWidth) {
      var alvoX = aba.offsetLeft - faixa.offsetLeft - (faixa.clientWidth - aba.offsetWidth) / 2;
      faixa.scrollTo({ left: alvoX, behavior: semMovimento ? "auto" : "smooth" });
    }
    if (focar) aba.focus();
  }
  if (abas.length) {
    abas.forEach(function (b, i) {
      b.addEventListener("click", function () { abrir(b, false); });
      b.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") abrir(abas[(i + 1) % abas.length], true);
        else if (e.key === "ArrowLeft") abrir(abas[(i - 1 + abas.length) % abas.length], true);
      });
    });
    abrir(abas.filter(function (b) { return b.getAttribute("aria-selected") === "true"; })[0] || abas[0], false);
  }

  /* ---------- fotos redondas acompanham o scroll ---------- */
  var bolas = [].slice.call(document.querySelectorAll(".bola"));
  if (bolas.length && !semMovimento) {
    var pedido = false;
    var mover = function () {
      pedido = false;
      var A = window.innerHeight;
      bolas.forEach(function (b) {
        var r = b.getBoundingClientRect();
        if (r.bottom < -100 || r.top > A + 100) return;
        var t = ((r.top + r.height / 2) / A - 0.5) * 2; /* -1 no topo, 1 embaixo */
        if (b.hasAttribute("data-gira")) b.style.setProperty("--giro", (t * -38).toFixed(1) + "deg");
        else b.style.setProperty("--desliza", (t * -4).toFixed(2) + "%");
      });
    };
    window.addEventListener("scroll", function () { if (!pedido) { pedido = true; requestAnimationFrame(mover); } }, { passive: true });
    mover();
  }

  /* ---------- horários: destaca hoje e diz se está aberto (hora de Brasília) ---------- */
  var TURNOS = [[660, 810], [1140, 1320]]; /* 11:00–13:30 e 19:00–22:00, em minutos */
  try {
    var partes = new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
    var mapa = {}; partes.forEach(function (x) { mapa[x.type] = x.value; });
    var dia = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(mapa.weekday);
    var min = parseInt(mapa.hour, 10) * 60 + parseInt(mapa.minute, 10);
    var linha = document.querySelector('.horas tr[data-dia="' + dia + '"]');
    if (linha) linha.classList.add("hoje");
    var agora = document.getElementById("agora");
    if (agora && dia >= 0) {
      var util = dia >= 1 && dia <= 5, texto = "", aberto = false;
      if (util && min >= TURNOS[0][0] && min < TURNOS[0][1]) { aberto = true; texto = "Aberto agora, até 13:30"; }
      else if (util && min >= TURNOS[1][0] && min < TURNOS[1][1]) { aberto = true; texto = "Aberto agora, até 22:00"; }
      else if (util && min < TURNOS[0][0]) texto = "Fechado agora. Abre hoje às 11:00";
      else if (util && min < TURNOS[1][0]) texto = "Fechado agora. Abre hoje às 19:00";
      else if (dia === 5 || dia === 6 || dia === 0) texto = "Fechado agora. Abre segunda às 11:00";
      else texto = "Fechado agora. Abre amanhã às 11:00";
      agora.textContent = texto;
      agora.classList.toggle("aberto", aberto);
      agora.hidden = false;
    }
  } catch (e) { /* sem Intl: a tabela continua valendo */ }
})();
