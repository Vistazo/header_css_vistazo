async function solicitarPermisoNotificaciones() {
  if (!("Notification" in window)) {
      console.error("Las notificaciones no están soportadas en este navegador.");
      return;
  }

  // Verificar el estado actual de los permisos
  const permisoActual = Notification.permission;

  if (permisoActual === "granted") {
      console.log("Permisos de notificación ya otorgados.");
      mostrarNotificacion("¡Hola!", "Ya tienes las notificaciones activadas.");
  } else if (permisoActual === "denied") {
      console.warn("Permiso de notificaciones denegado. Por favor, habilítalo manualmente.");
      // Opcional: Mostrar instrucciones al usuario.
      mostrarInstruccionesPermiso();
  } else if (permisoActual === "default") {
      console.log("Permisos de notificación aún no solicitados. Solicitando...");
      try {
          const nuevoPermiso = await Notification.requestPermission();
          if (nuevoPermiso === "granted") {
            console.log("Permisos otorgados por el usuario.");
            mostrarNotificacion("¡Gracias!", "Ahora las notificaciones están habilitadas.");
          } else if (nuevoPermiso === "denied") {
            console.warn("El usuario denegó los permisos de notificación.");
            mostrarInstruccionesPermiso();
          }
      } catch (error) {
          console.error("Error solicitando permisos de notificación:", error);
      }
  }
}

function mostrarNotificacion(titulo, cuerpo) {
  if ("Notification" in window) {
      new Notification(titulo, { body: cuerpo });
  }
}

function mostrarInstruccionesPermiso() {
  // Proporcionar instrucciones amigables al usuario para habilitar permisos manualmente.
  // alert(
  //     "Para activar las notificaciones, ve a la configuración del navegador, busca la sección de notificaciones para este sitio web y habilítalas."
  // );
}

// Llamar automáticamente a la función al cargar la página
solicitarPermisoNotificaciones();

// Reformatear fechas del live blog: "2026/06/07 16:23" → pill "16:23 PM" + pill "7 junio 2026"
(function () {
    var MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];

    function reformatDates() {
        document.querySelectorAll('.r_date_post[data-date]:not([data-reformed])').forEach(function (el) {
            var raw = el.getAttribute('data-date');
            var m = raw.match(/(\d{4})[\/\-](\d{2})[\/\-](\d{2})\s+(\d{2}):(\d{2})/);
            if (!m) return;

            var hours    = parseInt(m[4], 10);
            var minutes  = parseInt(m[5], 10);
            var day      = parseInt(m[3], 10);
            var monthIdx = parseInt(m[2], 10) - 1;
            var year     = m[1];

            var ampm    = hours >= 12 ? 'PM' : 'AM';
            var timeStr = hours.toString().padStart(2, '0') + ':' + minutes.toString().padStart(2, '0') + ' ' + ampm;
            var dateStr = day + ' ' + MESES[monthIdx] + ' ' + year;

            el.innerHTML =
                '<span class="r_time_post">' + timeStr + '</span>' +
                '<span class="r_dateonly_post">' + dateStr + '</span>';
            el.setAttribute('data-reformed', '1');
        });
    }

    function init() {
        reformatDates();

        // Reintentos cada 400ms hasta 6s por si el contenido carga dinámicamente
        var attempts = 0;
        var interval = setInterval(function () {
            reformatDates();
            if (++attempts >= 15) clearInterval(interval);
        }, 400);

        // MutationObserver como respaldo continuo
        new MutationObserver(function (mutations) {
            if (mutations.some(function (m) { return m.addedNodes.length > 0; })) {
                reformatDates();
            }
        }).observe(document.body, { childList: true, subtree: true });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();

// Mover relacionadas debajo de la imagen
document.addEventListener('DOMContentLoaded', function () {
    const relacionadas = document.querySelector('.r_relacionadas');
    const imagenBlock = document.querySelector('.R_AUTOR_IMG_REDES .mt-2');
    if (relacionadas && imagenBlock) {
        const relatedContent = relacionadas.querySelector('.relatedContent');
        if (relatedContent && !relatedContent.querySelector('.r_te-puede-interesar')) {
            const label = document.createElement('p');
            label.className = 'r_te-puede-interesar';
            label.textContent = 'Te puede interesar:';
            relatedContent.insertBefore(label, relatedContent.firstChild);
        }
        imagenBlock.insertAdjacentElement('afterend', relacionadas);
    }

    // Reemplazar imagen de Google por botón
    const wrapper = document.querySelector('.canal_whatsapp_movil');
    if (wrapper) {
        const imgLink = wrapper.querySelector('a:not(.vtz-wsp-card):not(.vtz-google-btn)');
        if (imgLink) {
            imgLink.classList.add('vtz-google-news-btn');
            imgLink.innerHTML =
                '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">' +
                '<path stroke="none" d="M0 0h24v24H0z" fill="none"/>' +
                '<path d="M12 2a9.96 9.96 0 0 1 6.29 2.226a1 1 0 0 1 .04 1.52l-1.51 1.362a1 1 0 0 1 -1.265 .06a6 6 0 1 0 2.103 6.836l.001 -.004h-3.66a1 1 0 0 1 -.992 -.883l-.007 -.117v-2a1 1 0 0 1 1 -1h6.945a1 1 0 0 1 .994 .89c.04 .367 .061 .737 .061 1.11c0 5.523 -4.477 10 -10 10s-10 -4.477 -10 -10s4.477 -10 10 -10z"/>' +
                '</svg>' +
                '<span>Agregar en Google</span>';
        }
    }
});



/* ── Función: tarjetas "Lea también" / "REVISE TAMBIÉN" ── */
(function () {
  // LEA TAMBIEN, LEA tambien
  var LABEL_RE = /^(REVISE\s+TAMBIÉN|LEA\s+TAMBIÉN|Lea\s+también|LEA\s+TAMBIEN|Lea\s+tambien)\s*:?\s*/i;

  function injectLeaTambienStyles() {
    if (document.getElementById("lea-tambien-styles")) return;
    var s = document.createElement("style");
    s.id = "lea-tambien-styles";
    s.textContent = [
      ".lea-tambien-card{border-left:3px solid #111;background:#F3F2ED;padding:10px 14px;margin:18px 0;display:block;}",
      ".lea-tambien-label{font-size:10px;font-weight:700;color:#111;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:8px;}",
      ".lea-tambien-body{display:flex;gap:12px;align-items:flex-start;}",
      ".lea-tambien-text{flex:1;min-width:0;}",
      ".lea-tambien-title{font-family:'Zalando Sans',sans-serif;font-size:16px;font-weight:500;color:#111;text-decoration:none;line-height:1;display:block;}",
      ".lea-tambien-title:hover{color:#111;}",
      ".lea-tambien-first{color:#e60000;}",
      ".lea-tambien-title:hover .lea-tambien-first{color:#b30000;}",
      ".lea-tambien-date{font-size:12px;color:#555;margin-top:5px;display:block;}",
      ".lea-tambien-thumb{flex-shrink:0;width:80px;height:60px;overflow:hidden;background:#ddd;}",
      ".lea-tambien-thumb img{width:100%;height:100%;object-fit:cover;display:block;}",
    ].join("");
    document.head.appendChild(s);
  }

  function formatLeaTambienDate(raw) {
    var d = new Date(raw);
    if (isNaN(d.getTime())) return "";
    return new Intl.DateTimeFormat("es-ES", {
      day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
    }).format(d);
  }

  function extractDateFromUrl(url) {
    var m = url.match(/\/(\d{4}-\d{2}-\d{2})[/-]/);
    return m ? formatLeaTambienDate(m[1]) : "";
  }

  function buildLeaTambienCard(href, title, date) {
    var card = document.createElement("div");
    card.className = "lea-tambien-card";
    var spaceIdx = title.indexOf(" ");
    var titleHtml = spaceIdx > -1
      ? '<span style="color:#e60000">' + title.slice(0, spaceIdx) + "</span>" + title.slice(spaceIdx)
      : '<span style="color:#e60000">' + title + "</span>";
    card.innerHTML =
      '<div class="lea-tambien-label">LEA TAMBIÉN</div>' +
      '<div class="lea-tambien-body">' +
        '<div class="lea-tambien-text">' +
          '<a class="lea-tambien-title" href="' + href + '" style="color:#111;text-decoration:none;">' + titleHtml + "</a>" +
          '<span class="lea-tambien-date">' + date + "</span>" +
        "</div>" +
      "</div>";
    return card;
  }

  function enrichLeaTambienCard(card, href) {
    fetch(href)
      .then(function (r) { return r.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, "text/html");

        var ogImg = doc.querySelector('meta[property="og:image"]');
        if (ogImg && ogImg.getAttribute("content")) {
          var body = card.querySelector(".lea-tambien-body");
          var thumb = document.createElement("div");
          thumb.className = "lea-tambien-thumb";
          thumb.innerHTML = '<img src="' + ogImg.getAttribute("content") + '" alt="" loading="lazy">';
          body.appendChild(thumb);
        }

        var dateMeta = doc.querySelector(
          'meta[property="article:published_time"],' +
          'meta[name="date"],' +
          'meta[name="DC.date"],' +
          'time[itemprop="datePublished"]'
        );
        if (dateMeta) {
          var raw = dateMeta.getAttribute("content") || dateMeta.getAttribute("datetime");
          var formatted = formatLeaTambienDate(raw);
          if (formatted) {
            var dateEl = card.querySelector(".lea-tambien-date");
            if (dateEl) dateEl.textContent = formatted;
          }
        }
      })
      .catch(function () {});
  }

  function transformParagraph(p) {
    var cleanText = p.textContent.replace(/​/g, '').trim();
    if (!p.isConnected || !LABEL_RE.test(cleanText)) return;
    var link = p.querySelector("a[href]");
    if (!link) return;

    var href = link.href;
    var title = cleanText.replace(LABEL_RE, "").trim();
    if (!title) title = link.textContent.trim().replace(LABEL_RE, "").trim();
    var date = extractDateFromUrl(href);
    var card = buildLeaTambienCard(href, title, date);

    p.parentNode.replaceChild(card, p);

    try {
      if (new URL(href).hostname === window.location.hostname) {
        enrichLeaTambienCard(card, href);
      }
    } catch (_) {}
  }

  function transformLeaTambien(root) {
    injectLeaTambienStyles();
    (root || document).querySelectorAll("p").forEach(transformParagraph);
  }

  /* Algunos "LEA TAMBIÉN" se renderizan después de DOMContentLoaded
     (carga asíncrona del cuerpo del artículo), por eso se observan
     los párrafos que se agreguen más tarde. */
  function observeNewParagraphs() {
    var observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        mutation.addedNodes.forEach(function (node) {
          if (node.nodeType !== 1) return;
          if (node.tagName === "P") {
            transformParagraph(node);
          } else if (node.querySelectorAll) {
            node.querySelectorAll("p").forEach(transformParagraph);
          }
        });
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function init() {
    transformLeaTambien(document);
    observeNewParagraphs();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

// Activar notificaciones asi la pagina las tenga desactivadas
async function activarNotificaciones() {
  // Verificar el estado actual del permiso
  Notification.requestPermission().then(permission => {
    console.log("Estado de permisos:", permission);
      if (permission === "granted") {
          // Notificaciones ya activadas
          new Notification("¡Notificaciones activadas con éxito!", {
              body: "Ahora recibirás notificaciones importantes.",
              icon: "https://codigomarret.online/upload/img/logo-vis.png" // Reemplaza con la URL del icono de tu aplicación
          });
      } else if (permission === "denied") {
          // Si están denegadas, informa al usuario que debe activarlas manualmente
          alert("Parece que tienes las notificaciones desactivadas. Por favor, actívalas manualmente en la configuración del navegador.");
      } else {
          // Caso "default" o cuando el usuario no interactúa
          alert("Por favor, habilita las notificaciones para recibir actualizaciones.");
      }
  }).catch(error => {
      console.error("Error al solicitar notificaciones:", error);
  });
}


setTimeout(() => {
  let contador = 0;

  document.querySelectorAll('.r_enumeration').forEach(item => {
      const prev = item.previousElementSibling;

      if (!prev || !prev.classList.contains('r_enumeration')) {
          contador = 1; // inicia nuevo bloque
      } else {
          contador++;
      }

      item.setAttribute('data-num', contador);
  });
}, 1000);


/* ── Cronología horizontal (componentes r_cronologia_* del CMS) ──
   El CMS entrega los componentes como hermanos dentro del cuerpo de la nota:
     .r_cronologia_inicio  título general, abre la cronología
     .r_cronologia_fecha   abre un evento (todo lo que sigue hasta la próxima
                           fecha o el fin pertenece a ese evento)
     .r_cronologia_fin     cierra la cronología; se oculta al inicializar
   Se mueven los nodos originales (sin innerHTML ni clonados) a una sección
   .vtz-cronologia con barra de fechas, flechas y tarjetas desplazables.
   Si falta el fin o no hay fechas, el contenido queda tal cual.
   Reinicializar a mano: window.vtzCronologia.init() (es idempotente). */
(function () {
  "use strict";

  var ROOT = "vtz-cronologia";
  var BODY_SEL = '.text_detail.R_TEXT .text.resizable[itemprop="articleBody"]';
  var MARKER_SEL = ".r_cronologia_inicio, .r_cronologia_fecha, .r_cronologia_fin";
  // Contenedores de publicidad que el CMS intercala entre párrafos: no son
  // editoriales, así que se dejan fuera de las tarjetas (después de la sección).
  var AD_SEL = '[id$="_ad"], .publi, .Center2Display';
  var INTERACTIVE_SEL = "a, button, input, select, textarea, summary, label, iframe, video, audio, [contenteditable], [role='button'], [tabindex]";
  var LONG_DATE_CHARS = 12;
  var SETTLE_MS = 120;
  var RELEASE_MS = 1000;

  var reducedMotionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var supportsScrollEnd = "onscrollend" in window;
  var instances = [];
  var uid = 0;
  var resizeObserver = null;
  var mutationObserver = null;
  var scheduled = null;

  function isElement(node) { return !!node && node.nodeType === 1; }
  function hasClass(node, cls) { return isElement(node) && node.classList.contains(cls); }
  function isBlank(node) {
    if (node.nodeType === 8) return true;
    return node.nodeType === 3 && !node.textContent.trim();
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function prefersReducedMotion() { return !!(reducedMotionQuery && reducedMotionQuery.matches); }
  function cleanText(node) { return node.textContent.replace(/​/g, "").replace(/\s+/g, " ").trim(); }

  function make(tag, cls, attrs) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (attrs) {
      Object.keys(attrs).forEach(function (key) { node.setAttribute(key, attrs[key]); });
    }
    return node;
  }

  function arrowButton(direction) {
    var isPrev = direction === "prev";
    var btn = make("button", ROOT + "__arrow " + ROOT + "__arrow--" + direction, {
      type: "button",
      "aria-label": isPrev ? "Evento anterior" : "Evento siguiente",
    });
    // SVG decorativo generado por el script (no es contenido editorial)
    btn.innerHTML =
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">' +
      '<path d="' + (isPrev ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7") + '" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      "</svg>";
    return btn;
  }

  /* ── Lectura y validación (sin tocar el DOM) ── */
  function parse(inicio) {
    var between = [];
    var fin = null;
    var node = inicio.nextSibling;

    while (node) {
      // Otro inicio antes del fin, o una cronología ya construida (con su
      // FIN ya usado): esta está incompleta y no debe absorber a la otra
      if (hasClass(node, "r_cronologia_inicio") || hasClass(node, ROOT) || hasClass(node, ROOT + "__fin")) return null;
      if (hasClass(node, "r_cronologia_fin")) { fin = node; break; }
      between.push(node);
      node = node.nextSibling;
    }
    if (!fin) return null;

    var intro = [];
    var events = [];
    var ads = [];
    var current = null;

    between.forEach(function (n) {
      if (isElement(n) && n.matches(AD_SEL)) { ads.push(n); return; }
      if (hasClass(n, "r_cronologia_fecha")) {
        current = { fecha: n, nodes: [] };
        events.push(current);
        return;
      }
      if (current) current.nodes.push(n);
      else intro.push(n);
    });

    if (!events.length) return null;
    return { inicio: inicio, fin: fin, intro: intro, events: events, ads: ads };
  }

  /* ── Construcción: crea la interfaz y mueve los nodos originales ── */
  function build(data) {
    var id = ROOT + "-" + (++uid);
    var inicio = data.inicio;
    var parent = inicio.parentNode;
    var count = data.events.length;
    var titleText = cleanText(inicio);

    var section = make("section", ROOT + (count === 1 ? " " + ROOT + "--single" : ""), { id: id });
    parent.insertBefore(section, inicio);

    // Encabezado: rótulo + título general (el propio nodo de inicio)
    var head = make("div", ROOT + "__head");
    var kicker = make("p", ROOT + "__kicker");
    kicker.textContent = "Línea de tiempo";
    head.appendChild(kicker);
    inicio.classList.add(ROOT + "__title");
    if (titleText) {
      if (!inicio.id) inicio.id = id + "-titulo";
      inicio.setAttribute("role", "heading");
      inicio.setAttribute("aria-level", "2");
      section.setAttribute("aria-labelledby", inicio.id);
    } else {
      inicio.hidden = true;
      section.setAttribute("aria-label", "Línea de tiempo");
    }
    head.appendChild(inicio);
    section.appendChild(head);

    // Contenido entre el inicio y la primera fecha
    if (data.intro.some(function (n) { return !isBlank(n); })) {
      var intro = make("div", ROOT + "__intro");
      data.intro.forEach(function (n) { intro.appendChild(n); });
      section.appendChild(intro);
    }

    // Controles: flecha · barra de fechas · flecha
    var controls = make("div", ROOT + "__controls");
    var prev = arrowButton("prev");
    var next = arrowButton("next");
    var scroller = make("div", ROOT + "__dates-scroller");
    var datesList = make("ol", ROOT + "__dates", { "aria-label": "Fechas de la línea de tiempo" });
    scroller.appendChild(datesList);
    controls.appendChild(prev);
    controls.appendChild(scroller);
    controls.appendChild(next);
    section.appendChild(controls);

    // Tarjetas
    var viewport = make("div", ROOT + "__viewport", {
      tabindex: "0",
      role: "region",
      "aria-label": "Eventos de la línea de tiempo",
    });
    var track = make("ol", ROOT + "__track");
    viewport.appendChild(track);
    section.appendChild(viewport);

    var cards = [];
    var dateButtons = [];

    data.events.forEach(function (ev, i) {
      var cardId = id + "-evento-" + (i + 1);
      var label = cleanText(ev.fecha) || pad(i + 1);

      var card = make("li", ROOT + "__card", { id: cardId, "data-index": String(i) });
      if (label.length > LONG_DATE_CHARS) card.classList.add(ROOT + "__card--long-date");

      var cardHead = make("div", ROOT + "__card-head");
      var num = make("span", ROOT + "__num", { "aria-hidden": "true" });
      num.textContent = pad(i + 1);
      ev.fecha.classList.add(ROOT + "__card-date");
      cardHead.appendChild(num);
      cardHead.appendChild(ev.fecha);

      var body = make("div", ROOT + "__card-body");
      ev.nodes.forEach(function (n) { body.appendChild(n); });

      card.appendChild(cardHead);
      card.appendChild(body);
      track.appendChild(card);
      cards.push(card);

      var item = make("li", ROOT + "__date-item");
      var btn = make("button", ROOT + "__date", {
        type: "button",
        "aria-controls": cardId,
        "data-index": String(i),
        tabindex: "-1",
      });
      var sr = make("span", ROOT + "__sr");
      sr.textContent = "Evento " + (i + 1) + " de " + count + ": ";
      var dot = make("span", ROOT + "__dot", { "aria-hidden": "true" });
      var text = make("span", ROOT + "__date-label");
      text.textContent = label;
      btn.appendChild(dot);
      btn.appendChild(sr);
      btn.appendChild(text);
      item.appendChild(btn);
      datesList.appendChild(item);
      dateButtons.push(btn);
    });

    // Pie: ayuda + contador
    var foot = make("div", ROOT + "__foot");
    var hint = make("p", ROOT + "__hint");
    hint.textContent = "Selecciona una fecha o desliza para explorar";
    var counter = make("p", ROOT + "__counter", { "aria-live": "polite", "aria-atomic": "true" });
    foot.appendChild(hint);
    foot.appendChild(counter);
    section.appendChild(foot);

    // Publicidad intercalada: queda justo después de la cronología, en su orden
    data.ads.forEach(function (ad) { parent.insertBefore(ad, data.fin); });

    // Solo ahora, con todo construido, se oculta el marcador de fin
    data.fin.hidden = true;
    data.fin.classList.add(ROOT + "__fin");
    data.fin.setAttribute("aria-hidden", "true");

    inicio.setAttribute("data-vtz-cronologia", id);
    section.setAttribute("data-vtz-ready", "true");

    return new Timeline({
      section: section,
      prev: prev,
      next: next,
      scroller: scroller,
      datesList: datesList,
      viewport: viewport,
      track: track,
      cards: cards,
      dateButtons: dateButtons,
      counter: counter,
    });
  }

  /* ── Comportamiento de cada cronología (estado independiente) ── */
  function Timeline(parts) {
    var self = this;
    Object.keys(parts).forEach(function (k) { self[k] = parts[k]; });
    this.count = this.cards.length;
    this.index = 0;
    this.programmatic = false;
    this.settleTimer = null;
    this.releaseTimer = null;
    this.lastWidth = 0;
    this.fitFrame = 0;

    this.onPrev = function () { self.go(self.index - 1); };
    this.onNext = function () { self.go(self.index + 1); };
    this.onDateClick = function (e) {
      var btn = e.target.closest("." + ROOT + "__date");
      if (btn) self.select(Number(btn.getAttribute("data-index")), { smooth: true });
    };
    this.onDateKey = function (e) { self.handleDateKey(e); };
    this.onViewportKey = function (e) { self.handleViewportKey(e); };
    this.onTrackClick = function (e) { self.handleTrackClick(e); };
    this.onScroll = function () { self.handleScroll(); };
    this.onScrollEnd = function () { self.settle(); };
    this.onUserScrollStart = function () { self.releaseProgrammatic(); };
    this.onMediaLoad = function () { self.fitHeight(); };

    this.prev.addEventListener("click", this.onPrev);
    this.next.addEventListener("click", this.onNext);
    this.datesList.addEventListener("click", this.onDateClick);
    this.datesList.addEventListener("keydown", this.onDateKey);
    this.viewport.addEventListener("keydown", this.onViewportKey);
    this.track.addEventListener("click", this.onTrackClick);
    this.viewport.addEventListener("scroll", this.onScroll, { passive: true });
    if (supportsScrollEnd) this.viewport.addEventListener("scrollend", this.onScrollEnd);
    // Si el usuario toca o usa la rueda durante una animación, manda el usuario
    this.viewport.addEventListener("pointerdown", this.onUserScrollStart, { passive: true });
    this.viewport.addEventListener("touchstart", this.onUserScrollStart, { passive: true });
    this.viewport.addEventListener("wheel", this.onUserScrollStart, { passive: true });
    // Imágenes que terminan de cargar cambian la altura de su tarjeta
    this.track.addEventListener("load", this.onMediaLoad, true);

    if (resizeObserver) {
      resizeObserver.observe(this.viewport);
      this.cards.forEach(function (card) { resizeObserver.observe(card); });
    }
    this.lastWidth = this.viewport.clientWidth;
    this.update(false);
    this.fitHeight(0);
  }

  Timeline.prototype.go = function (i) {
    if (i < 0 || i >= this.count) return; // sin navegación circular
    this.select(i, { smooth: true });
  };

  Timeline.prototype.select = function (i, opts) {
    opts = opts || {};
    i = Math.max(0, Math.min(this.count - 1, i));
    this.index = i;
    this.update(!!opts.smooth);
    if (opts.scrollCards !== false) this.scrollToCard(i, !!opts.smooth);
    else this.fitHeight();
  };

  Timeline.prototype.update = function (smooth) {
    var i = this.index;
    var last = this.count - 1;

    this.cards.forEach(function (card, k) {
      var on = k === i;
      card.classList.toggle(ROOT + "__card--active", on);
      if (on) card.setAttribute("aria-current", "step");
      else card.removeAttribute("aria-current");
    });
    this.dateButtons.forEach(function (btn, k) {
      var on = k === i;
      btn.classList.toggle(ROOT + "__date--active", on);
      btn.setAttribute("tabindex", on ? "0" : "-1");
      if (on) btn.setAttribute("aria-current", "step");
      else btn.removeAttribute("aria-current");
    });

    // aria-disabled (y no disabled) para no perder el foco al llegar al extremo
    this.prev.setAttribute("aria-disabled", String(i === 0));
    this.next.setAttribute("aria-disabled", String(i === last));
    this.counter.textContent = pad(i + 1) + " / " + pad(this.count);
    this.revealDate(i, smooth);
  };

  // Desplaza solo la barra de fechas (nunca la página) para centrar la activa
  Timeline.prototype.revealDate = function (i, smooth) {
    var sc = this.scroller;
    var max = sc.scrollWidth - sc.clientWidth;
    if (max <= 0) return;
    var btn = this.dateButtons[i];
    var target = btn.offsetLeft - (sc.clientWidth - btn.offsetWidth) / 2;
    target = Math.max(0, Math.min(max, target));
    if (Math.abs(sc.scrollLeft - target) < 1) return;
    scrollElement(sc, target, smooth);
  };

  Timeline.prototype.cardOffset = function (i) {
    return this.cards[i].offsetLeft - this.cards[0].offsetLeft;
  };

  Timeline.prototype.scrollToCard = function (i, smooth) {
    var vp = this.viewport;
    var max = vp.scrollWidth - vp.clientWidth;
    // Con dos tarjetas visibles, el último evento queda limitado por el final
    // del scroll: se recorta el destino y la selección se conserva.
    var target = Math.max(0, Math.min(max, this.cardOffset(i)));
    this.fitHeight(target);
    if (Math.abs(vp.scrollLeft - target) < 1) return;

    var self = this;
    this.programmatic = true;
    clearTimeout(this.releaseTimer);
    this.releaseTimer = setTimeout(function () { self.programmatic = false; }, RELEASE_MS);
    scrollElement(vp, target, smooth);
  };

  Timeline.prototype.releaseProgrammatic = function () {
    this.programmatic = false;
    clearTimeout(this.releaseTimer);
  };

  /* La zona de tarjetas toma la altura de las tarjetas que quedan a la vista
     en la posición indicada (o la actual). No recorta lo visible: se recalcula
     al navegar, al deslizar, al redimensionar y cuando una tarjeta crece. */
  Timeline.prototype.fitHeight = function (scrollLeft) {
    var vp = this.viewport;
    var sl = scrollLeft == null ? vp.scrollLeft : scrollLeft;
    var width = vp.clientWidth;
    var tallest = 0;
    for (var k = 0; k < this.count; k++) {
      var left = this.cardOffset(k) - sl;
      var right = left + this.cards[k].offsetWidth;
      if (right > 1 && left < width - 1) tallest = Math.max(tallest, this.cards[k].offsetHeight);
    }
    if (!tallest) return;
    var cs = window.getComputedStyle(vp);
    var extra = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    var value = Math.ceil(tallest + extra) + "px";
    if (vp.style.height !== value) vp.style.height = value;
  };

  Timeline.prototype.queueFit = function () {
    if (this.fitFrame) return;
    var self = this;
    this.fitFrame = window.requestAnimationFrame(function () {
      self.fitFrame = 0;
      self.fitHeight();
    });
  };

  Timeline.prototype.handleScroll = function () {
    // Mientras el usuario desliza, la altura acompaña a las tarjetas que entran
    if (!this.programmatic) this.queueFit();
    if (supportsScrollEnd) return; // el resto se resuelve en scrollend
    var self = this;
    clearTimeout(this.settleTimer);
    this.settleTimer = setTimeout(function () { self.settle(); }, SETTLE_MS);
  };

  Timeline.prototype.settle = function () {
    // Fin de un desplazamiento lanzado por el script: no recalcula la selección
    if (this.programmatic) { this.releaseProgrammatic(); this.fitHeight(); return; }
    this.syncFromScroll();
    this.fitHeight();
  };

  // Tras un deslizamiento manual elige la tarjeta según lo que quedó visible
  Timeline.prototype.syncFromScroll = function () {
    var vp = this.viewport;
    var sl = vp.scrollLeft;
    var width = vp.clientWidth;
    var max = vp.scrollWidth - width;
    var visible = [];
    var nearest = 0;
    var nearestDist = Infinity;
    var self = this;

    this.cards.forEach(function (card, k) {
      var left = self.cardOffset(k) - sl;
      var right = left + card.offsetWidth;
      var shown = Math.min(right, width) - Math.max(left, 0);
      if (shown >= card.offsetWidth * 0.6) visible.push(k);
      if (Math.abs(left) < nearestDist) { nearestDist = Math.abs(left); nearest = k; }
    });

    if (!visible.length) visible.push(nearest);
    // Si la activa sigue a la vista no se cambia (evita que el contador retroceda)
    if (visible.indexOf(this.index) !== -1) return;

    var pick = sl >= max - 2 ? visible[visible.length - 1] : visible[0];
    this.select(pick, { scrollCards: false, smooth: true });
  };

  Timeline.prototype.handleDateKey = function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var btn = e.target.closest("." + ROOT + "__date");
    if (!btn) return;
    var i = Number(btn.getAttribute("data-index"));
    var target = null;
    if (e.key === "ArrowRight") target = Math.min(this.count - 1, i + 1);
    else if (e.key === "ArrowLeft") target = Math.max(0, i - 1);
    else if (e.key === "Home") target = 0;
    else if (e.key === "End") target = this.count - 1;
    if (target === null) return;
    e.preventDefault();
    this.select(target, { smooth: true });
    // Navegación explícita con teclado dentro de la barra: el foco acompaña
    this.dateButtons[target].focus({ preventScroll: true });
  };

  Timeline.prototype.handleViewportKey = function (e) {
    // Solo si el foco está en el propio carrusel: no captura teclas de
    // enlaces, reproductores ni campos dentro de las tarjetas
    if (e.target !== this.viewport || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "ArrowRight") { e.preventDefault(); this.go(this.index + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); this.go(this.index - 1); }
  };

  // Pulsar una tarjeta visible la marca como activa (sin desplazar)
  Timeline.prototype.handleTrackClick = function (e) {
    var hit = e.target.closest(INTERACTIVE_SEL);
    if (hit && this.track.contains(hit)) return;
    var card = e.target.closest("." + ROOT + "__card");
    if (!card || !this.track.contains(card)) return;
    var i = Number(card.getAttribute("data-index"));
    if (i !== this.index) this.select(i, { scrollCards: false, smooth: true });
  };

  Timeline.prototype.handleResize = function () {
    var w = this.viewport.clientWidth;
    if (!w || w === this.lastWidth) return;
    this.lastWidth = w;
    // Mantiene la selección y realinea sin animación
    this.scrollToCard(this.index, false);
    this.revealDate(this.index, false);
    this.fitHeight();
  };

  Timeline.prototype.destroy = function () {
    clearTimeout(this.settleTimer);
    clearTimeout(this.releaseTimer);
    if (this.fitFrame) window.cancelAnimationFrame(this.fitFrame);
    if (resizeObserver) {
      resizeObserver.unobserve(this.viewport);
      this.cards.forEach(function (card) { resizeObserver.unobserve(card); });
    }
    this.track.removeEventListener("load", this.onMediaLoad, true);
    this.prev.removeEventListener("click", this.onPrev);
    this.next.removeEventListener("click", this.onNext);
    this.datesList.removeEventListener("click", this.onDateClick);
    this.datesList.removeEventListener("keydown", this.onDateKey);
    this.viewport.removeEventListener("keydown", this.onViewportKey);
    this.track.removeEventListener("click", this.onTrackClick);
    this.viewport.removeEventListener("scroll", this.onScroll);
    this.viewport.removeEventListener("scrollend", this.onScrollEnd);
    this.viewport.removeEventListener("pointerdown", this.onUserScrollStart);
    this.viewport.removeEventListener("touchstart", this.onUserScrollStart);
    this.viewport.removeEventListener("wheel", this.onUserScrollStart);
  };

  function scrollElement(node, left, smooth) {
    var behavior = smooth && !prefersReducedMotion() ? "smooth" : "auto";
    if (typeof node.scrollTo === "function") node.scrollTo({ left: left, behavior: behavior });
    else node.scrollLeft = left;
  }

  /* ── Inicialización (idempotente) ── */
  function cleanup() {
    instances = instances.filter(function (inst) {
      if (inst.section.isConnected) return true;
      inst.destroy();
      return false;
    });
  }

  function initAll() {
    cleanup();
    document.querySelectorAll(BODY_SEL).forEach(function (body) {
      // Solo marcadores hijos directos y aún no procesados
      Array.prototype.slice.call(body.children).forEach(function (child) {
        if (!hasClass(child, "r_cronologia_inicio") || child.hasAttribute("data-vtz-cronologia")) return;
        if (!child.parentNode) return;
        var data = parse(child);
        if (!data) return; // incompleta: se deja el contenido original
        try {
          instances.push(build(data));
        } catch (err) {
          console.error("Cronología: no se pudo inicializar", err);
        }
      });
    });
    // Descarta los registros de mutación que generó la propia construcción
    if (mutationObserver) mutationObserver.takeRecords();
  }

  function schedule() {
    if (scheduled) return;
    scheduled = setTimeout(function () {
      scheduled = null;
      initAll();
    }, 60);
  }

  function relevantAddition(node) {
    if (!isElement(node) || node.classList.contains(ROOT)) return false;
    return node.matches(MARKER_SEL) || !!node.querySelector(MARKER_SEL);
  }

  /* El scroll infinito de Iter agrega notas sin emitir un evento propio:
     se observa solo #iter-content-wrapper y se agrupan las mutaciones. */
  function observe() {
    if (!window.MutationObserver || mutationObserver) return;
    var root = document.getElementById("iter-content-wrapper") || document.body;
    mutationObserver = new MutationObserver(function (records) {
      var needed = false;
      for (var r = 0; r < records.length && !needed; r++) {
        var rec = records[r];
        if (isElement(rec.target) && rec.target.closest("." + ROOT)) continue;
        if (rec.removedNodes.length && instances.length) needed = true;
        for (var a = 0; a < rec.addedNodes.length && !needed; a++) {
          if (relevantAddition(rec.addedNodes[a])) needed = true;
        }
      }
      if (needed) schedule();
    });
    mutationObserver.observe(root, { childList: true, subtree: true });
  }

  function start() {
    if (window.ResizeObserver && !resizeObserver) {
      resizeObserver = new ResizeObserver(function (entries) {
        entries.forEach(function (entry) {
          for (var k = 0; k < instances.length; k++) {
            var inst = instances[k];
            if (inst.viewport === entry.target) { inst.handleResize(); break; }
            if (inst.track.contains(entry.target)) { inst.queueFit(); break; }
          }
        });
      });
    } else if (!window.ResizeObserver) {
      var t = null;
      window.addEventListener("resize", function () {
        clearTimeout(t);
        t = setTimeout(function () {
          instances.forEach(function (inst) { inst.handleResize(); });
        }, 150);
      });
    }
    initAll();
    observe();
  }

  window.vtzCronologia = { init: initAll };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();


/* ── Videos de YouTube pegados en la nota: responsive automático ──
   Los redactores pegan el código de YouTube en el componente HTML del CMS
   (div.html_text) o en un post del live blog (.r_html_post), con tamaños
   fijos, estilos en línea o envoltorios propios. Aquí se limpia:
     - el iframe pierde width/height/style/frameborder y toma la clase .vtz-yt
       (16:9 a todo el ancho; 9:16 centrado si es un Short)
     - los divs que solo envuelven al video pierden su style en línea
     - un src de watch?v=, youtu.be o /shorts/ se pasa a /embed/
   El iframe no se mueve de lugar (moverlo lo recargaría). No se tocan los
   reproductores del propio CMS. Reaplicar a mano: window.vtzYoutube.init() */
(function () {
  "use strict";

  var SCOPE_SEL = '.text_detail.R_TEXT [itemprop="articleBody"], .r_html_post';
  // Reproductores del CMS/tema que ya son responsive: no se tocan
  var SKIP_SEL = ".youtube_video, .r_youtube_post, .art-youtube, .responsive-video, [frame], .multimediaMacroWrapper, .multimedia";
  // Hasta aquí se sube limpiando envoltorios (estos se conservan intactos)
  var BOUNDARY_SEL = '[itemprop="articleBody"], .r_html_post, .html_text, .paragraph, ' +
    ".vtz-cronologia__card-body, .vtz-cronologia__intro, li, td, th, blockquote, figure";
  var YT_HOST = /(^|\.)(youtube\.com|youtube-nocookie\.com|youtu\.be)$/i;
  var ALLOW = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen";
  var DROP_ATTRS = ["width", "height", "style", "frameborder", "scrolling", "align", "marginwidth", "marginheight", "border", "hspace", "vspace"];
  var supportsAspect = !!(window.CSS && CSS.supports && CSS.supports("aspect-ratio", "16 / 9"));
  var observer = null;
  var pending = null;

  function parseUrl(raw) {
    if (!raw) return null;
    try {
      return new URL(raw.trim().replace(/^\/\//, "https://"), window.location.href);
    } catch (_) {
      return null;
    }
  }

  // "1m30s", "90s" o "90" → segundos
  function toSeconds(t) {
    if (!t) return 0;
    if (/^\d+$/.test(t)) return parseInt(t, 10);
    var m = String(t).match(/(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?/);
    if (!m) return 0;
    return (parseInt(m[1] || 0, 10) * 3600) + (parseInt(m[2] || 0, 10) * 60) + parseInt(m[3] || 0, 10);
  }

  /* Devuelve { src, vertical } con el src normalizado a /embed/, o null si
     no es YouTube. Un src que ya es /embed/ se respeta tal cual (con https). */
  function normalize(raw) {
    var u = parseUrl(raw);
    if (!u || !YT_HOST.test(u.hostname)) return null;
    var path = u.pathname;
    var vertical = /^\/shorts\//.test(path);
    var id = null;

    if (/^\/embed\//.test(path)) {
      u.protocol = "https:";
      return { src: u.href, vertical: false };
    }
    if (/youtu\.be$/i.test(u.hostname)) id = path.split("/")[1];
    else if (path === "/watch") id = u.searchParams.get("v");
    else {
      var m = path.match(/^\/(?:shorts|live|v)\/([^/?#]+)/);
      if (m) id = m[1];
    }
    if (!id || !/^[\w-]{6,}$/.test(id)) return null;

    var params = [];
    var start = toSeconds(u.searchParams.get("t") || u.searchParams.get("start"));
    if (start) params.push("start=" + start);
    var list = u.searchParams.get("list");
    if (list) params.push("list=" + encodeURIComponent(list));
    return {
      src: "https://www.youtube.com/embed/" + id + (params.length ? "?" + params.join("&") : ""),
      vertical: vertical,
    };
  }

  // ¿El elemento contiene solo este hijo (más espacios, comentarios o <br>)?
  function wrapsOnly(parent, child) {
    for (var n = parent.firstChild; n; n = n.nextSibling) {
      if (n === child) continue;
      if (n.nodeType === 8) continue;
      if (n.nodeType === 3 && !n.textContent.replace(/ |​/g, "").trim()) continue;
      if (n.nodeType === 1 && n.tagName === "BR") continue;
      return false;
    }
    return true;
  }

  function fixHeight(iframe) {
    // Solo navegadores sin aspect-ratio (Safari < 15): alto calculado a mano
    var ratio = iframe.classList.contains("vtz-yt--vertical") ? 16 / 9 : 9 / 16;
    var w = iframe.getBoundingClientRect().width;
    if (w) iframe.style.setProperty("height", Math.round(w * ratio) + "px", "important");
  }

  function processIframe(iframe) {
    if (iframe.hasAttribute("data-vtz-yt")) return;
    if (iframe.closest(SKIP_SEL)) return;

    var attrSrc = iframe.getAttribute("src");
    var dataSrc = iframe.getAttribute("data-src");
    var info = normalize(attrSrc) || normalize(dataSrc);
    if (!info) return; // no es YouTube

    // Vertical si es un Short o si el código pegado venía más alto que ancho
    // (solo con medidas en píxeles: width="100%" no dice nada de la proporción)
    var px = function (v) { return /^\s*\d+(\.\d+)?\s*(px)?\s*$/i.test(v || "") ? parseFloat(v) : 0; };
    var w = px(iframe.getAttribute("width"));
    var h = px(iframe.getAttribute("height"));
    var vertical = info.vertical || (w > 0 && h > 0 && h > w * 1.1);

    DROP_ATTRS.forEach(function (a) { iframe.removeAttribute(a); });
    if (!iframe.getAttribute("title")) iframe.setAttribute("title", "Video de YouTube");
    if (!iframe.getAttribute("allow")) iframe.setAttribute("allow", ALLOW);
    iframe.setAttribute("allowfullscreen", "");
    // YouTube rechaza (error 153) los embeds que no envían referrer
    var rp = (iframe.getAttribute("referrerpolicy") || "").toLowerCase();
    var reload = false;
    if (rp === "no-referrer" || rp === "same-origin") reload = true; // ya cargó mal
    if (!rp || reload) iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");

    // src: se reescribe si venía como enlace (watch, youtu.be, shorts); si solo
    // cambió la política de referrer, se vuelve a asignar para recargarlo bien
    var fixedSrc = attrSrc && normalize(attrSrc);
    if (fixedSrc && fixedSrc.src !== attrSrc) iframe.setAttribute("src", fixedSrc.src);
    else if (reload && attrSrc) iframe.setAttribute("src", attrSrc);
    var fixedData = dataSrc && normalize(dataSrc);
    if (fixedData && fixedData.src !== dataSrc) iframe.setAttribute("data-src", fixedData.src);

    iframe.classList.add("vtz-yt");
    if (vertical) iframe.classList.add("vtz-yt--vertical");

    // Envoltorios pegados junto con el video: se les quita el style en línea
    var node = iframe;
    var parent = node.parentElement;
    while (parent && !parent.matches(BOUNDARY_SEL) && wrapsOnly(parent, node)) {
      if (parent.hasAttribute("style")) parent.removeAttribute("style");
      parent.removeAttribute("width");
      parent.removeAttribute("height");
      parent.classList.add("vtz-yt-wrap");
      node = parent;
      parent = node.parentElement;
    }

    iframe.setAttribute("data-vtz-yt", "1");
    if (!supportsAspect) fixHeight(iframe);
  }

  function initAll() {
    document.querySelectorAll(SCOPE_SEL).forEach(function (scope) {
      scope.querySelectorAll("iframe").forEach(processIframe);
    });
  }

  function schedule() {
    if (pending) return;
    pending = setTimeout(function () { pending = null; initAll(); }, 60);
  }

  // Notas del scroll infinito y posts nuevos del live blog
  function observe() {
    if (!window.MutationObserver || observer) return;
    var root = document.getElementById("iter-content-wrapper") || document.body;
    observer = new MutationObserver(function (records) {
      for (var r = 0; r < records.length; r++) {
        var added = records[r].addedNodes;
        for (var a = 0; a < added.length; a++) {
          var n = added[a];
          if (n.nodeType === 1 && (n.tagName === "IFRAME" || n.querySelector("iframe"))) { schedule(); return; }
        }
      }
    });
    observer.observe(root, { childList: true, subtree: true });
  }

  function start() {
    initAll();
    observe();
    if (!supportsAspect) {
      var t = null;
      window.addEventListener("resize", function () {
        clearTimeout(t);
        t = setTimeout(function () { document.querySelectorAll("iframe.vtz-yt").forEach(fixHeight); }, 150);
      });
    }
  }

  window.vtzYoutube = { init: initAll, normalize: normalize };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
