/* ==========================================================
   MAIN.JS — animações de entrada e transição de página
   ========================================================== */

(function () {
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* O navegador sabe virar página (View Transitions)? Chrome, Edge e Safari novos sim. */
  var hasPageFlip = "CSSViewTransitionRule" in window;
  if (hasPageFlip) {
    document.documentElement.classList.add("vt");
  }

  /* ---------- Entrada dos elementos ao rolar ---------- */
  var items = document.querySelectorAll("[data-reveal]");

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    items.forEach(function (el) { observer.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Cliques em links internos ---------- */
  var turn = document.querySelector(".page-turn");

  document.addEventListener("click", function (event) {
    var link = event.target.closest("a[href]");
    if (!link || reduceMotion) return;

    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    if (link.target === "_blank" || link.hasAttribute("download")) return;

    var href = link.getAttribute("href");
    if (!href || href.charAt(0) === "#" || href.indexOf("mailto:") === 0 || href.indexOf("tel:") === 0) return;

    var url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin) return;

    var isEnvelope = link.classList.contains("envelope");

    /* Navegador com efeito de livro: só os envelopes esperam as folhas subirem */
    if (hasPageFlip) {
      if (!isEnvelope) return; /* link normal: o navegador vira a página sozinho */

      event.preventDefault();
      link.classList.add("is-opening");
      setTimeout(function () {
        window.location.href = link.href;
      }, 250);
      return;
    }

    /* Navegadores sem o efeito (ex.: Firefox): cortina deslizando */
    if (!turn) return;

    event.preventDefault();
    var wait = 0;

    if (isEnvelope) {
      link.classList.add("is-opening");
      wait = 250;
    }

    setTimeout(function () {
      turn.classList.add("is-leaving");
    }, wait);

    setTimeout(function () {
      window.location.href = link.href;
    }, wait + 350);
  });

  /* Botão "voltar" do navegador */
  window.addEventListener("pageshow", function (event) {
    if (event.persisted) {
      if (turn) turn.classList.remove("is-leaving");
      document.querySelectorAll(".is-opening").forEach(function (el) {
        el.classList.remove("is-opening");
      });
    }
  });
})();
