(function (global) {
  'use strict';

  var app = (global.CircuitoApp = global.CircuitoApp || {});
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var NOMBRE_POR_DEFECTO = 'Técnico/a de NEXUS';
  var MAX_NOMBRE = 24;
  var enlazado = false;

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

  function html(tag, clase, texto) {
    var nodo = document.createElement(tag);
    if (clase) {
      nodo.className = clase;
    }
    if (texto !== undefined) {
      nodo.textContent = texto;
    }
    return nodo;
  }

  /* Sello dorado (SVG original): borde dentado, anillo de texto y chip central. */
  function crearSello() {
    var svg = el('svg', { viewBox: '0 0 140 160', class: 'sello-svg', 'aria-hidden': 'true', focusable: 'false' });
    var defs = el('defs', {}, svg);
    var oro = el('linearGradient', { id: 'sello-oro', x1: '0', y1: '0', x2: '1', y2: '1' }, defs);
    el('stop', { offset: '0', 'stop-color': '#FFF1A0' }, oro);
    el('stop', { offset: '0.5', 'stop-color': '#E2AE22' }, oro);
    el('stop', { offset: '1', 'stop-color': '#9A6A00' }, oro);
    var brillo = el('linearGradient', { id: 'sello-brillo', x1: '0', y1: '0', x2: '1', y2: '0' }, defs);
    el('stop', { offset: '0', 'stop-color': '#FFFFFF', 'stop-opacity': '0' }, brillo);
    el('stop', { offset: '0.5', 'stop-color': '#FFFFFF', 'stop-opacity': '0.8' }, brillo);
    el('stop', { offset: '1', 'stop-color': '#FFFFFF', 'stop-opacity': '0' }, brillo);
    var recorte = el('clipPath', { id: 'sello-recorte' }, defs);
    el('circle', { cx: 70, cy: 70, r: 64 }, recorte);
    el('path', { id: 'sello-anillo', d: 'M70 70 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0' }, defs);

    // Cintas
    el('path', { d: 'M48 112 L36 156 L52 146 L62 158 L66 116 Z', fill: '#B8860B', stroke: '#6B4A00', 'stroke-width': 2 }, svg);
    el('path', { d: 'M92 112 L104 156 L88 146 L78 158 L74 116 Z', fill: '#B8860B', stroke: '#6B4A00', 'stroke-width': 2 }, svg);

    // Borde dentado (gira lento)
    var giro = el('g', { class: 'sello-giro' }, svg);
    var puntos = [];
    for (var i = 0; i < 48; i++) {
      var r = i % 2 === 0 ? 66 : 59;
      var a = (Math.PI / 24) * i;
      puntos.push((70 + r * Math.cos(a)).toFixed(1) + ',' + (70 + r * Math.sin(a)).toFixed(1));
    }
    el('polygon', { points: puntos.join(' '), fill: 'url(#sello-oro)', stroke: '#6B4A00', 'stroke-width': 2 }, giro);
    var texto = el('text', { 'font-family': 'var(--font-mono)', 'font-size': '9.5', 'font-weight': '700', fill: '#3F2C00', 'letter-spacing': '1.5' }, giro);
    var tp = el('textPath', { href: '#sello-anillo', startOffset: '0' }, texto);
    tp.textContent = 'TÉCNICO/A REPARADOR/A · NEXUS · ';

    // Centro
    el('circle', { cx: 70, cy: 70, r: 33, fill: '#C9961C', stroke: '#FFF1A0', 'stroke-width': 3 }, svg);
    el('rect', { x: 55, y: 55, width: 30, height: 30, rx: 5, fill: 'none', stroke: '#3F2C00', 'stroke-width': 3.5 }, svg);
    el('path', { d: 'M73 59 L63 72 H70 L66 82 L77 68 H70 Z', fill: '#3F2C00' }, svg);
    el('path', {
      d: 'M61 50v5M70 50v5M79 50v5M61 85v5M70 85v5M79 85v5M50 61h5M50 70h5M50 79h5M85 61h5M85 70h5M85 79h5',
      stroke: '#3F2C00',
      'stroke-width': 2.5,
      'stroke-linecap': 'round'
    }, svg);

    // Reflejo que barre
    var g = el('g', { 'clip-path': 'url(#sello-recorte)' }, svg);
    var barrido = el('g', { class: 'sello-brillo' }, g);
    el('rect', { x: -10, y: -10, width: 30, height: 160, fill: 'url(#sello-brillo)', transform: 'skewX(-18)' }, barrido);
    return svg;
  }

  /* Firma manuscrita de Volt + mini Volt. */
  function crearFirma() {
    var cont = document.createDocumentFragment();
    if (app.arte && typeof app.arte.volt === 'function') {
      var mini = html('span', 'cert-firma-volt');
      mini.setAttribute('aria-hidden', 'true');
      mini.appendChild(app.arte.volt('feliz'));
      cont.appendChild(mini);
    }
    var svg = el('svg', { viewBox: '0 0 200 70', class: 'firma-svg', 'aria-hidden': 'true', focusable: 'false' });
    el('path', {
      class: 'firma-trazo',
      d: 'M12 18 C18 40 24 56 30 58 C36 56 44 28 50 14 M58 44 C50 44 48 58 58 58 C68 58 70 44 60 42 M80 10 C78 30 76 48 80 58 M98 22 C96 36 96 50 100 58 C104 60 110 54 112 50 M90 32 H110 M118 54 C140 40 160 34 190 30',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 3,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    }, svg);
    cont.appendChild(svg);
    return cont;
  }

  function fechaHoy() {
    try {
      return new Date().toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch (e) {
      var d = new Date();
      return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
    }
  }

  function pintarGaleria(cont, insignias) {
    cont.innerHTML = '';
    insignias.forEach(function (ins) {
      var fig = html('figure', 'galeria-item' + (ins.desbloqueada ? ' is-desbloqueada' : ' is-bloqueada'));
      var arte = html('div', 'galeria-arte');
      arte.setAttribute('aria-hidden', 'true');
      if (app.insignias) {
        arte.appendChild(app.insignias.crearSVG(ins.id, { bloqueada: !ins.desbloqueada }));
      }
      fig.appendChild(arte);
      var cap = html('figcaption', 'galeria-texto');
      cap.appendChild(html('strong', 'galeria-nombre', ins.nombre));
      cap.appendChild(
        html('span', 'galeria-estado', ins.desbloqueada ? '✓ Obtenida' : 'Bloqueada')
      );
      cap.appendChild(
        html(
          'span',
          'galeria-frase',
          ins.desbloqueada
            ? ins.frase || (app.insignias ? app.insignias.datos(ins.id).frase || '' : '')
            : ins.descripcion || ''
        )
      );
      fig.appendChild(cap);
      cont.appendChild(fig);
    });
  }

  function pintarAprendizajes(lista, completos, cortos) {
    lista.innerHTML = '';
    completos.forEach(function (texto, idx) {
      var corto = cortos[idx] || {};
      var li = html('li', 'aprendizaje-tarjeta aprendizaje-tarjeta--corta');
      var cabecera = html('div', 'aprendizaje-cabecera');
      var icono = html('span', 'aprendizaje-icono-grande');
      icono.setAttribute('aria-hidden', 'true');
      var svg = app.arte && app.arte.icono ? app.arte.icono(corto.icono || 'cpu') : null;
      if (svg) {
        icono.appendChild(svg);
      }
      cabecera.appendChild(icono);
      cabecera.appendChild(html('p', 'aprendizaje-frase', corto.frase || texto));
      li.appendChild(cabecera);

      if (corto.frase) {
        var idDetalle = 'aprendizaje-detalle-' + idx;
        var btn = html('button', 'btn-saber-mas', 'Saber más');
        btn.type = 'button';
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-controls', idDetalle);
        var detalle = html('p', 'aprendizaje-texto', texto);
        detalle.id = idDetalle;
        detalle.hidden = true;
        btn.addEventListener('click', function () {
          var abrir = btn.getAttribute('aria-expanded') !== 'true';
          detalle.hidden = !abrir;
          btn.textContent = abrir ? 'Ver menos' : 'Saber más';
          btn.setAttribute('aria-expanded', abrir ? 'true' : 'false');
        });
        li.appendChild(btn);
        li.appendChild(detalle);
      }
      lista.appendChild(li);
    });
  }

  function actualizarNombre() {
    var entrada = document.getElementById('cert-nombre-entrada');
    var salida = document.getElementById('cert-nombre');
    if (!entrada || !salida) {
      return;
    }
    var valor = String(entrada.value || '').slice(0, MAX_NOMBRE).trim();
    // Solo textContent: nunca se interpreta como HTML y no se guarda en ningún lado
    salida.textContent = valor || NOMBRE_POR_DEFECTO;
    salida.classList.toggle('is-por-defecto', !valor);
  }

  function enlazar() {
    if (enlazado) {
      return;
    }
    enlazado = true;
    var entrada = document.getElementById('cert-nombre-entrada');
    var btnImprimir = document.getElementById('btn-imprimir');
    if (entrada) {
      entrada.addEventListener('input', actualizarNombre);
    }
    if (btnImprimir) {
      btnImprimir.addEventListener('click', function () {
        if (app.audio) {
          app.audio.reproducir('clic');
        }
        global.print();
      });
    }
  }

  /**
   * Pinta galería, certificado y aprendizajes de la pantalla final.
   * @param {{puntajeTotal:number, puntajeMaximo:number, insignias:Array, aprendizajesClave:string[]}} datos
   */
  function render(datos) {
    enlazar();
    var galeria = document.getElementById('cierre-insignias');
    if (galeria) {
      pintarGaleria(galeria, datos.insignias || []);
    }

    var entrada = document.getElementById('cert-nombre-entrada');
    if (entrada) {
      entrada.value = '';
    }
    actualizarNombre();

    var puntaje = document.getElementById('cert-puntaje');
    if (puntaje) {
      puntaje.textContent = datos.puntajeTotal + ' / ' + datos.puntajeMaximo + ' pts';
    }
    var fecha = document.getElementById('cert-fecha');
    if (fecha) {
      fecha.textContent = fechaHoy();
    }

    var mini = document.getElementById('cert-insignias');
    if (mini) {
      mini.innerHTML = '';
      var ganadas = (datos.insignias || []).filter(function (i) {
        return i.desbloqueada;
      });
      var lista = html('ul', 'cert-insignias-lista');
      lista.setAttribute('aria-label', 'Insignias obtenidas');
      ganadas.forEach(function (ins) {
        var li = html('li', 'cert-insignia');
        if (app.insignias) {
          li.appendChild(app.insignias.crearSVG(ins.id));
        }
        li.appendChild(html('span', 'cert-insignia-nombre', ins.nombre));
        lista.appendChild(li);
      });
      mini.appendChild(lista);
    }

    var sello = document.getElementById('cert-sello');
    if (sello && !sello.firstChild) {
      sello.appendChild(crearSello());
    }
    var firma = document.getElementById('cert-firma-trazo');
    if (firma) {
      firma.innerHTML = '';
      firma.appendChild(crearFirma());
    }

    var aprendizajes = document.getElementById('cierre-aprendizajes');
    if (aprendizajes) {
      var meta = global.JUEGO_DATA || {};
      pintarAprendizajes(aprendizajes, datos.aprendizajesClave || [], meta.aprendizajesCortos || []);
    }
  }

  app.certificado = {
    render: render
  };
})(window);
