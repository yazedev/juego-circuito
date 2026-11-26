(function (global) {
  'use strict';

  var app = (global.CircuitoApp = global.CircuitoApp || {});
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var contador = 0;

  /* Metales: degradés decorativos (no llevan texto encima). */
  var METALES = {
    bronce: { claro: '#F2B77A', medio: '#C47A3A', oscuro: '#6E3E16', emblema: '#3A1F08', borde: '#4D2A0C' },
    plata: { claro: '#FFFFFF', medio: '#B9C4CF', oscuro: '#6C7885', emblema: '#26303A', borde: '#3E4852' },
    oro: { claro: '#FFF3A6', medio: '#F0C030', oscuro: '#A07000', emblema: '#3F2C00', borde: '#6B4A00' }
  };

  /* Forma y emblema de cada insignia (viewBox 0 0 120 120). */
  var DISENOS = {
    tecnico: {
      nivel: 'bronce',
      forma: 'M60 6 L106 21 V58 C106 85 87 105 60 115 C33 105 14 85 14 58 V21 Z',
      emblema: function (g, color) {
        // Chip con pines
        el('rect', { x: 40, y: 40, width: 40, height: 40, rx: 6, fill: 'none', stroke: color, 'stroke-width': 5 }, g);
        el('rect', { x: 52, y: 52, width: 16, height: 16, rx: 3, fill: color }, g);
        el('path', {
          d: 'M48 32v8M60 32v8M72 32v8M48 80v8M60 80v8M72 80v8M32 48h8M32 60h8M32 72h8M80 48h8M80 60h8M80 72h8',
          stroke: color,
          'stroke-width': 4,
          'stroke-linecap': 'round'
        }, g);
      }
    },
    diagnosticador: {
      nivel: 'plata',
      forma: 'M60 6 L107 33 V87 L60 114 L13 87 V33 Z',
      emblema: function (g, color) {
        // Lupa con onda de diagnóstico
        el('circle', { cx: 54, cy: 54, r: 21, fill: 'none', stroke: color, 'stroke-width': 5.5 }, g);
        el('path', { d: 'M69 69 L86 86', stroke: color, 'stroke-width': 8, 'stroke-linecap': 'round' }, g);
        el('path', {
          d: 'M38 55 H45 L49 45 L55 64 L59 52 H70',
          fill: 'none',
          stroke: color,
          'stroke-width': 4,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round'
        }, g);
      }
    },
    overclock: {
      nivel: 'oro',
      forma: estrella(60, 62, 56, 27, 5),
      emblema: function (g, color) {
        // Rayo
        el('path', { d: 'M66 32 L44 66 H59 L52 92 L78 56 H63 L72 32 Z', fill: color }, g);
      }
    }
  };

  function el(tag, attrs, parent) {
    var nodo = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach(function (k) {
      nodo.setAttribute(k, String(attrs[k]));
    });
    if (parent) {
      parent.appendChild(nodo);
    }
    return nodo;
  }

  function estrella(cx, cy, rExt, rInt, puntas) {
    var d = '';
    for (var i = 0; i < puntas * 2; i++) {
      var r = i % 2 === 0 ? rExt : rInt;
      var ang = (Math.PI / puntas) * i - Math.PI / 2;
      d += (i === 0 ? 'M' : 'L') + (cx + r * Math.cos(ang)).toFixed(1) + ' ' + (cy + r * Math.sin(ang)).toFixed(1) + ' ';
    }
    return d + 'Z';
  }

  function candado(g) {
    el('rect', { x: 45, y: 58, width: 30, height: 24, rx: 5, fill: 'var(--color-texto-suave)' }, g);
    el('path', {
      d: 'M51 58 V50 A9 9 0 0 1 69 50 V58',
      fill: 'none',
      stroke: 'var(--color-texto-suave)',
      'stroke-width': 5,
      'stroke-linecap': 'round'
    }, g);
    el('circle', { cx: 60, cy: 69, r: 3.5, fill: 'var(--color-superficie-elevada)' }, g);
  }

  /**
   * SVG de una insignia.
   * @param {string} id tecnico | diagnosticador | overclock
   * @param {{bloqueada?: boolean}} [opciones]
   * @returns {SVGSVGElement|null}
   */
  function crearSVG(id, opciones) {
    var diseno = DISENOS[id];
    if (!diseno) {
      return null;
    }
    var bloqueada = Boolean(opciones && opciones.bloqueada);
    var metal = METALES[diseno.nivel];
    var n = ++contador;

    var svg = el('svg', {
      viewBox: '0 0 120 120',
      class: 'insignia-svg insignia--' + id + ' nivel--' + diseno.nivel + (bloqueada ? ' is-bloqueada' : ''),
      'aria-hidden': 'true',
      focusable: 'false'
    });

    var defs = el('defs', {}, svg);
    var gMetal = el('linearGradient', { id: 'ins-m' + n, x1: '0', y1: '0', x2: '1', y2: '1' }, defs);
    el('stop', { offset: '0', 'stop-color': metal.claro }, gMetal);
    el('stop', { offset: '0.45', 'stop-color': metal.medio }, gMetal);
    el('stop', { offset: '1', 'stop-color': metal.oscuro }, gMetal);
    var gInterior = el('linearGradient', { id: 'ins-i' + n, x1: '1', y1: '1', x2: '0', y2: '0' }, defs);
    el('stop', { offset: '0', 'stop-color': metal.claro }, gInterior);
    el('stop', { offset: '0.55', 'stop-color': metal.medio }, gInterior);
    el('stop', { offset: '1', 'stop-color': metal.oscuro }, gInterior);
    var gBrillo = el('linearGradient', { id: 'ins-b' + n, x1: '0', y1: '0', x2: '1', y2: '0' }, defs);
    el('stop', { offset: '0', 'stop-color': '#FFFFFF', 'stop-opacity': '0' }, gBrillo);
    el('stop', { offset: '0.5', 'stop-color': '#FFFFFF', 'stop-opacity': '0.75' }, gBrillo);
    el('stop', { offset: '1', 'stop-color': '#FFFFFF', 'stop-opacity': '0' }, gBrillo);
    var clip = el('clipPath', { id: 'ins-c' + n }, defs);
    el('path', { d: diseno.forma }, clip);

    var interior = 'translate(60 60) scale(0.8) translate(-60 -60)';

    if (bloqueada) {
      // Silueta + candado
      el('path', {
        d: diseno.forma,
        class: 'insignia-silueta',
        fill: 'var(--color-superficie-elevada)',
        stroke: 'var(--color-borde-control)',
        'stroke-width': 4,
        'stroke-dasharray': '7 5'
      }, svg);
      var sombra = el('g', { opacity: '0.25' }, svg);
      diseno.emblema(sombra, 'var(--color-texto-suave)');
      candado(el('g', { class: 'insignia-candado' }, svg));
      return svg;
    }

    // Marco exterior metálico + bisel interior
    el('path', { d: diseno.forma, fill: 'url(#ins-m' + n + ')', stroke: metal.borde, 'stroke-width': 4, 'stroke-linejoin': 'round' }, svg);
    el('path', {
      d: diseno.forma,
      transform: interior,
      fill: 'url(#ins-i' + n + ')',
      stroke: metal.claro,
      'stroke-width': 2.5,
      'stroke-linejoin': 'round',
      opacity: '0.95'
    }, svg);
    diseno.emblema(el('g', { class: 'insignia-emblema' }, svg), metal.emblema);

    // Reflejo que barre la insignia (recortado a su forma)
    var recorte = el('g', { 'clip-path': 'url(#ins-c' + n + ')' }, svg);
    var barrido = el('g', { class: 'insignia-brillo' }, recorte);
    el('rect', { x: -10, y: -20, width: 34, height: 160, fill: 'url(#ins-b' + n + ')', transform: 'skewX(-18)' }, barrido);

    return svg;
  }

  /* ----------------------------------------------------------------------
     Bandeja de insignias del HUD
     ---------------------------------------------------------------------- */

  function datosInsignia(id) {
    var lista = (global.JUEGO_DATA && global.JUEGO_DATA.insignias) || [];
    for (var i = 0; i < lista.length; i++) {
      if (lista[i].id === id) {
        return lista[i];
      }
    }
    return { id: id, nombre: id };
  }

  function pintarRanura(li, id, desbloqueada) {
    var info = datosInsignia(id);
    li.innerHTML = '';
    li.classList.toggle('is-desbloqueada', desbloqueada);
    li.setAttribute('data-estado', desbloqueada ? 'desbloqueada' : 'bloqueada');
    li.appendChild(crearSVG(id, { bloqueada: !desbloqueada }));
    var sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = info.nombre + (desbloqueada ? ': obtenida' : ': bloqueada');
    li.appendChild(sr);
    li.title = info.nombre + (desbloqueada ? ' (obtenida)' : ' (bloqueada)');
  }

  function montarBandeja() {
    var bandeja = document.getElementById('bandeja-insignias');
    if (!bandeja) {
      return;
    }
    bandeja.innerHTML = '';
    Object.keys(DISENOS).forEach(function (id) {
      var li = document.createElement('li');
      li.className = 'bandeja-ranura';
      li.setAttribute('data-insignia', id);
      pintarRanura(li, id, false);
      bandeja.appendChild(li);
    });
  }

  function ranura(id) {
    return document.querySelector('#bandeja-insignias [data-insignia="' + id + '"]');
  }

  /** Bloquea en la bandeja las insignias que el estado ya no tiene (reintento / nueva partida). */
  function sincronizarBandeja(estado) {
    Object.keys(DISENOS).forEach(function (id) {
      var li = ranura(id);
      if (li && !(estado && estado[id]) && li.classList.contains('is-desbloqueada')) {
        pintarRanura(li, id, false);
      }
    });
  }

  /** Desbloquea una insignia en la bandeja con animación de encastre + destello. */
  function desbloquearEnBandeja(id) {
    var li = ranura(id);
    if (!li) {
      return;
    }
    pintarRanura(li, id, true);
    li.classList.remove('is-encastre');
    void li.offsetWidth;
    li.classList.add('is-encastre');
    global.setTimeout(function () {
      li.classList.remove('is-encastre');
    }, 1100);
  }

  /* ----------------------------------------------------------------------
     Caja misteriosa y mano (ceremonia)
     ---------------------------------------------------------------------- */

  function crearCajaSVG() {
    var svg = el('svg', { viewBox: '0 0 140 140', class: 'caja-svg', 'aria-hidden': 'true', focusable: 'false' });
    var chispas = el('g', { class: 'caja-chispas' }, svg);
    [[18, 30], [122, 26], [126, 96], [14, 102]].forEach(function (p, i) {
      el('path', {
        d: 'M' + p[0] + ' ' + (p[1] - 8) + ' L' + (p[0] + 2.5) + ' ' + (p[1] - 2.5) + ' L' + (p[0] + 8) + ' ' + p[1] + ' L' + (p[0] + 2.5) + ' ' + (p[1] + 2.5) + ' L' + p[0] + ' ' + (p[1] + 8) + ' L' + (p[0] - 2.5) + ' ' + (p[1] + 2.5) + ' L' + (p[0] - 8) + ' ' + p[1] + ' L' + (p[0] - 2.5) + ' ' + (p[1] - 2.5) + ' Z',
        fill: i % 2 ? 'var(--acento)' : 'var(--color-dorado)'
      }, chispas);
    });
    var cuerpo = el('g', { class: 'caja-cuerpo' }, svg);
    el('rect', { x: 26, y: 58, width: 88, height: 66, rx: 8, fill: 'var(--color-superficie-elevada)', stroke: 'var(--color-dorado)', 'stroke-width': 4 }, cuerpo);
    el('rect', { x: 63, y: 58, width: 14, height: 66, fill: 'var(--acento)' }, cuerpo);
    el('text', {
      x: 45,
      y: 106,
      'text-anchor': 'middle',
      'font-family': 'var(--font-titulo)',
      'font-weight': '700',
      'font-size': '34',
      fill: 'var(--color-dorado)'
    }, cuerpo).textContent = '?';
    el('text', {
      x: 96,
      y: 106,
      'text-anchor': 'middle',
      'font-family': 'var(--font-titulo)',
      'font-weight': '700',
      'font-size': '34',
      fill: 'var(--color-dorado)'
    }, cuerpo).textContent = '?';
    var tapa = el('g', { class: 'caja-tapa' }, svg);
    el('rect', { x: 18, y: 40, width: 104, height: 22, rx: 6, fill: 'var(--color-superficie-elevada)', stroke: 'var(--color-dorado)', 'stroke-width': 4 }, tapa);
    el('rect', { x: 63, y: 40, width: 14, height: 22, fill: 'var(--acento)' }, tapa);
    el('path', { d: 'M70 40 C56 22 42 26 48 36 C52 42 64 41 70 40 C76 41 88 42 92 36 C98 26 84 22 70 40 Z', fill: 'var(--acento)', stroke: 'var(--color-dorado)', 'stroke-width': 2 }, tapa);
    return svg;
  }

  function crearManoSVG() {
    var svg = el('svg', { viewBox: '0 0 24 24', class: 'mano-svg', 'aria-hidden': 'true', focusable: 'false', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    el('path', { d: 'M9 11V4.5a1.5 1.5 0 0 1 3 0V10' }, svg);
    el('path', { d: 'M12 9.5a1.5 1.5 0 0 1 3 0V11' }, svg);
    el('path', { d: 'M15 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.2a5 5 0 0 1-3.9-1.9L4 15.5a1.6 1.6 0 0 1 2.4-2.1L9 15.5' }, svg);
    return svg;
  }

  function prepararBandeja() {
    montarBandeja();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', prepararBandeja);
  } else {
    prepararBandeja();
  }

  app.insignias = {
    ids: Object.keys(DISENOS),
    nivel: function (id) {
      return DISENOS[id] ? DISENOS[id].nivel : null;
    },
    crearSVG: crearSVG,
    datos: datosInsignia,
    montarBandeja: montarBandeja,
    sincronizarBandeja: sincronizarBandeja,
    desbloquearEnBandeja: desbloquearEnBandeja,
    crearCajaSVG: crearCajaSVG,
    crearManoSVG: crearManoSVG
  };
})(window);
