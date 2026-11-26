(function (global) {
  'use strict';

  var app = (global.CircuitoApp = global.CircuitoApp || {});
  app.desafios = app.desafios || {};

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var PALETA_PARES = [
    'var(--color-dorado)',
    'var(--color-menta)',
    'var(--color-cobre)',
    'var(--tipo-opcion)',
    'var(--color-texto)'
  ];

  function crearSvgEl(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        el.setAttribute(k, String(attrs[k]));
      });
    }
    return el;
  }

  function render(contenedor, desafio, alResolver) {
    var ui = app.ui;
    contenedor.innerHTML = '';

    var pares = desafio.pares || [];
    var izquierdaItems =
      desafio.izquierdaItems ||
      pares.map(function (p) {
        return { id: p.id, texto: p.izquierda };
      });
    var derechaItems =
      desafio.derechaItems ||
      pares.map(function (p) {
        return { id: p.id, texto: p.derecha };
      });

    var conexiones = {};
    var fijos = {}; // pares fijados por la pista nivel 2
    var revisionActiva = false;
    var bloqueado = false;
    var nodoActivo = null;
    var dragState = null;
    var suprimirClick = false;

    var raiz = ui.crearElemento('div', { className: 'conectar-wrapper' });

    var instruccion = ui.crearElemento('p', {
      className: 'conectar-ayuda desafio-instruccion'
    });
    instruccion.appendChild(ui.crearIconoSVG('info'));
    instruccion.appendChild(
      ui.crearElemento('span', {
        text: 'Conectá cada elemento de la izquierda con su par de la derecha. Podés arrastrar una línea o elegir con clic / teclado (Enter o Espacio; Escape cancela).'
      })
    );

    var estadoLive = ui.crearElemento('p', {
      className: 'conectar-estado-live',
      text: 'Conectados: 0 de ' + pares.length,
      attrs: { 'aria-live': 'polite' }
    });

    var tablero = ui.crearElemento('div', { className: 'conectar-tablero' });

    var svg = crearSvgEl('svg', {
      class: 'conectar-svg',
      'aria-hidden': 'true'
    });

    var columnas = ui.crearElemento('div', { className: 'conectar-columnas' });

    var colIzq = ui.crearElemento('div', {
      className: 'conectar-col',
      attrs: { 'data-lado': 'izquierda' }
    });
    colIzq.appendChild(
      ui.crearElemento('h3', {
        className: 'conectar-col-titulo',
        text: desafio.etiquetaIzquierda || 'Columna izquierda'
      })
    );

    var colDer = ui.crearElemento('div', {
      className: 'conectar-col',
      attrs: { 'data-lado': 'derecha' }
    });
    colDer.appendChild(
      ui.crearElemento('h3', {
        className: 'conectar-col-titulo',
        text: desafio.etiquetaDerecha || 'Columna derecha'
      })
    );

    var nodosDOM = { izquierda: {}, derecha: {} };

    function crearNodo(item, lado) {
      var btn = ui.crearElemento('button', {
        className: 'nodo-conectar conectar-nodo-card',
        attrs: {
          type: 'button',
          'data-id': item.id,
          'data-lado': lado,
          'aria-pressed': 'false'
        }
      });
      btn.style.touchAction = 'none';

      var hwIcono = null;
      if (item.imagen && ui.crearFotoDispositivo) {
        hwIcono = ui.crearFotoDispositivo(item, 'nodo-foto');
      } else if (item.icono && app.arte && typeof app.arte.icono === 'function') {
        var svgIcono = app.arte.icono(item.icono);
        if (svgIcono) {
          hwIcono = ui.crearElemento('span', {
            className: 'hw-icono',
            attrs: { 'aria-hidden': 'true' }
          });
          hwIcono.appendChild(svgIcono);
        }
      }
      if (!hwIcono && ui.crearHwIcono) {
        hwIcono = ui.crearHwIcono(item.texto);
      }
      var contenido = ui.crearElemento('span', {
        className: 'nodo-conectar-contenido'
      });
      var texto = ui.crearElemento('span', {
        className: 'nodo-conectar-texto',
        text: item.corto || item.texto
      });
      if (item.corto) {
        // Palabra clave visible; el texto completo queda para lectores de pantalla
        texto.setAttribute('aria-hidden', 'true');
        contenido.appendChild(ui.crearElemento('span', { className: 'sr-only', text: item.texto }));
        btn.setAttribute('title', item.texto);
      }
      var badge = ui.crearElemento('span', {
        className: 'nodo-badge'
      });
      var puerto = ui.crearElemento('span', {
        className: 'nodo-puerto',
        attrs: { 'aria-hidden': 'true' }
      });

      contenido.appendChild(texto);
      contenido.appendChild(badge);

      if (lado === 'izquierda') {
        if (hwIcono) {
          btn.appendChild(hwIcono);
        }
        btn.appendChild(contenido);
        btn.appendChild(puerto);
      } else {
        btn.appendChild(puerto);
        if (hwIcono) {
          btn.appendChild(hwIcono);
        }
        btn.appendChild(contenido);
      }

      nodosDOM[lado][item.id] = btn;
      return btn;
    }

    izquierdaItems.forEach(function (item) {
      colIzq.appendChild(crearNodo(item, 'izquierda'));
    });
    derechaItems.forEach(function (item) {
      colDer.appendChild(crearNodo(item, 'derecha'));
    });

    columnas.appendChild(colIzq);
    columnas.appendChild(colDer);
    tablero.appendChild(columnas);
    tablero.appendChild(svg);

    var acciones = ui.crearElemento('div', { className: 'conectar-controles' });
    var btnLimpiar = ui.crearElemento('button', {
      className: 'btn btn-secundario',
      text: 'Limpiar conexiones',
      attrs: { type: 'button' }
    });
    var btnComprobar = ui.crearElemento('button', {
      className: 'btn btn-primario btn-confirmar',
      text: 'Comprobar pares',
      attrs: { type: 'button', disabled: 'disabled' }
    });

    acciones.appendChild(btnLimpiar);
    acciones.appendChild(btnComprobar);

    var ayudaBoton = ui.crearElemento('p', {
      className: 'conectar-ayuda-boton',
      text: 'Conectá los ' + pares.length + ' pares para comprobar'
    });

    raiz.appendChild(instruccion);
    raiz.appendChild(estadoLive);
    raiz.appendChild(tablero);
    raiz.appendChild(acciones);
    raiz.appendChild(ayudaBoton);
    contenedor.appendChild(raiz);

    function cantidadConectada() {
      return Object.keys(conexiones).length;
    }

    function obtenerCentroPuerto(btn, lado) {
      var rectTablero = tablero.getBoundingClientRect();
      var puerto = btn.querySelector('.nodo-puerto') || btn;
      var rectPin = puerto.getBoundingClientRect();
      if (rectPin.width === 0 && rectPin.height === 0) {
        var rectBtn = btn.getBoundingClientRect();
        return {
          x: (lado === 'izquierda' ? rectBtn.right : rectBtn.left) - rectTablero.left,
          y: rectBtn.top + rectBtn.height / 2 - rectTablero.top
        };
      }
      return {
        x: rectPin.left + rectPin.width / 2 - rectTablero.left,
        y: rectPin.top + rectPin.height / 2 - rectTablero.top
      };
    }

    function construirCurvaBezier(p1, p2) {
      var dx = Math.max(24, Math.abs(p2.x - p1.x) * 0.48);
      var c1x = p1.x + (p2.x >= p1.x ? dx : -dx);
      var c2x = p2.x - (p2.x >= p1.x ? dx : -dx);
      return 'M ' + p1.x + ' ' + p1.y + ' C ' + c1x + ' ' + p1.y + ', ' + c2x + ' ' + p2.y + ', ' + p2.x + ' ' + p2.y;
    }

    function actualizarEstadoNodosYLineas() {
      ['izquierda', 'derecha'].forEach(function (lado) {
        Object.keys(nodosDOM[lado]).forEach(function (id) {
          var btn = nodosDOM[lado][id];
          btn.classList.remove('is-conectado', 'is-correcto', 'is-incorrecto', 'is-activo');
          var activo = Boolean(nodoActivo && nodoActivo.lado === lado && nodoActivo.id === id);
          btn.setAttribute('aria-pressed', activo ? 'true' : 'false');
          if (activo) {
            btn.classList.add('is-activo');
          }
          var badge = btn.querySelector('.nodo-badge');
          if (badge) {
            badge.innerHTML = '';
            badge.hidden = true;
          }
        });
      });

      svg.innerHTML = '';

      var izqIds = Object.keys(conexiones);
      var paresADibujar = [];

      // Pasada 1: actualizar clases y badges antes de medir posiciones
      izqIds.forEach(function (izqId, idx) {
        var derId = conexiones[izqId];
        var btnIzq = nodosDOM.izquierda[izqId];
        var btnDer = nodosDOM.derecha[derId];
        if (!btnIzq || !btnDer) {
          return;
        }

        btnIzq.classList.add('is-conectado');
        btnDer.classList.add('is-conectado');

        var numeroPar = idx + 1;
        var esParCorrecto = izqId === derId;
        var color = PALETA_PARES[idx % PALETA_PARES.length];
        var claseLinea = 'conexion-linea';

        if (revisionActiva) {
          color = esParCorrecto ? 'var(--color-menta)' : 'var(--color-coral)';
          claseLinea += esParCorrecto ? ' is-correcta' : ' is-incorrecta';

          [btnIzq, btnDer].forEach(function (b) {
            b.classList.add(esParCorrecto ? 'is-correcto' : 'is-incorrecto');
            var badge = b.querySelector('.nodo-badge');
            if (badge) {
              badge.hidden = false;
              badge.innerHTML = '';
              badge.appendChild(ui.crearIconoSVG(esParCorrecto ? 'check' : 'error'));
              badge.appendChild(
                document.createTextNode(' ' + (esParCorrecto ? 'Par ' + numeroPar : 'Revisar'))
              );
            }
          });
        } else {
          [btnIzq, btnDer].forEach(function (b) {
            var badge = b.querySelector('.nodo-badge');
            if (badge) {
              badge.hidden = false;
              badge.textContent = '#' + numeroPar;
            }
          });
        }

        paresADibujar.push({
          btnIzq: btnIzq,
          btnDer: btnDer,
          color: color,
          claseLinea: claseLinea,
          punteada: Boolean(revisionActiva && !esParCorrecto)
        });
      });

      // Pasada 2: medir puertos con el layout ya estabilizado y trazar líneas SVG
      paresADibujar.forEach(function (par) {
        var p1 = obtenerCentroPuerto(par.btnIzq, 'izquierda');
        var p2 = obtenerCentroPuerto(par.btnDer, 'derecha');
        var path = crearSvgEl('path', {
          class: par.claseLinea,
          d: construirCurvaBezier(p1, p2),
          style: 'stroke:' + par.color
        });
        if (par.punteada) {
          path.setAttribute('stroke-dasharray', '7 5');
        }
        svg.appendChild(path);
      });

      if (dragState && dragState.arrastrando && dragState.lineaTemp) {
        svg.appendChild(dragState.lineaTemp);
      }

      var cant = cantidadConectada();
      var puedeComprobar = !bloqueado && cant >= pares.length;
      btnComprobar.disabled = !puedeComprobar;
      btnLimpiar.disabled = bloqueado || cant === 0;
      ayudaBoton.hidden = bloqueado || puedeComprobar;
      if (!revisionActiva && !bloqueado) {
        estadoLive.textContent = 'Conectados: ' + cant + ' de ' + pares.length;
      }
    }

    function establecerConexion(idA, ladoA, idB, ladoB) {
      if (bloqueado || ladoA === ladoB) {
        return;
      }
      var izqId = ladoA === 'izquierda' ? idA : idB;
      var derId = ladoA === 'derecha' ? idA : idB;
      var derFijo = Object.keys(fijos).some(function (k) {
        return fijos[k] === derId;
      });
      if (fijos[izqId] || derFijo) {
        nodoActivo = null;
        estadoLive.textContent = 'Ese par ya quedó fijado por la pista.';
        actualizarEstadoNodosYLineas();
        return;
      }

      Object.keys(conexiones).forEach(function (k) {
        if (conexiones[k] === derId) {
          delete conexiones[k];
        }
      });
      conexiones[izqId] = derId;
      revisionActiva = false;
      nodoActivo = null;

      if (app.audio) {
        app.audio.reproducir('clic');
      }
      actualizarEstadoNodosYLineas();
    }

    function seleccionarPorClic(btn) {
      if (bloqueado) {
        return;
      }
      var lado = btn.getAttribute('data-lado');
      var id = btn.getAttribute('data-id');
      var textoEl = btn.querySelector('.nodo-conectar-texto');
      var texto = textoEl ? textoEl.textContent : id;

      if (!nodoActivo) {
        nodoActivo = { lado: lado, id: id, texto: texto, el: btn };
        if (app.audio) {
          app.audio.reproducir('clic');
        }
        estadoLive.textContent =
          'Seleccionado "' + texto + '". Elegí su par en la otra columna o presioná Escape para cancelar.';
        actualizarEstadoNodosYLineas();
        return;
      }

      if (nodoActivo.lado === lado && nodoActivo.id === id) {
        nodoActivo = null;
        estadoLive.textContent = 'Selección cancelada. Conectados: ' + cantidadConectada() + ' de ' + pares.length;
        actualizarEstadoNodosYLineas();
        return;
      }

      if (nodoActivo.lado === lado) {
        nodoActivo = { lado: lado, id: id, texto: texto, el: btn };
        if (app.audio) {
          app.audio.reproducir('clic');
        }
        estadoLive.textContent = 'Seleccionado "' + texto + '". Elegí su par en la otra columna.';
        actualizarEstadoNodosYLineas();
        return;
      }

      establecerConexion(nodoActivo.id, nodoActivo.lado, id, lado);
    }

    function manejarPointerDown(e) {
      suprimirClick = false;
      if (bloqueado || (e.button !== undefined && e.button !== 0)) {
        return;
      }
      var btn = e.target.closest('.nodo-conectar');
      if (!btn) {
        return;
      }

      var lado = btn.getAttribute('data-lado');
      var id = btn.getAttribute('data-id');

      dragState = {
        pointerId: e.pointerId,
        origenBtn: btn,
        origenLado: lado,
        origenId: id,
        startX: e.clientX,
        startY: e.clientY,
        arrastrando: false,
        lineaTemp: null
      };

      if (typeof btn.setPointerCapture === 'function') {
        try {
          btn.setPointerCapture(e.pointerId);
        } catch (err) {}
      }
    }

    function manejarPointerMove(e) {
      if (!dragState || e.pointerId !== dragState.pointerId) {
        return;
      }
      var dx = e.clientX - dragState.startX;
      var dy = e.clientY - dragState.startY;
      if (!dragState.arrastrando && Math.hypot(dx, dy) >= 6) {
        dragState.arrastrando = true;
        nodoActivo = {
          lado: dragState.origenLado,
          id: dragState.origenId,
          texto: '',
          el: dragState.origenBtn
        };
        dragState.lineaTemp = crearSvgEl('path', {
          class: 'conexion-linea is-temporal'
        });
        actualizarEstadoNodosYLineas();
      }

      if (dragState.arrastrando && dragState.lineaTemp) {
        var rectTablero = tablero.getBoundingClientRect();
        var origen = obtenerCentroPuerto(dragState.origenBtn, dragState.origenLado);
        var destino = {
          x: e.clientX - rectTablero.left,
          y: e.clientY - rectTablero.top
        };
        dragState.lineaTemp.setAttribute('d', construirCurvaBezier(origen, destino));
      }
    }

    function finalizarDrag(e, cancelado) {
      if (!dragState || e.pointerId !== dragState.pointerId) {
        return;
      }
      var fueArrastre = dragState.arrastrando;
      var origenBtn = dragState.origenBtn;
      var origenId = dragState.origenId;
      var origenLado = dragState.origenLado;

      if (typeof origenBtn.releasePointerCapture === 'function') {
        try {
          if (origenBtn.hasPointerCapture && origenBtn.hasPointerCapture(e.pointerId)) {
            origenBtn.releasePointerCapture(e.pointerId);
          }
        } catch (err) {}
      }

      dragState = null;

      if (fueArrastre) {
        suprimirClick = true;
        global.setTimeout(function () {
          suprimirClick = false;
        }, 0);

        if (!cancelado) {
          var elementoBajoPuntero = document.elementFromPoint(e.clientX, e.clientY);
          var destinoBtn = elementoBajoPuntero ? elementoBajoPuntero.closest('.nodo-conectar') : null;
          if (destinoBtn && destinoBtn.getAttribute('data-lado') !== origenLado) {
            establecerConexion(
              origenId,
              origenLado,
              destinoBtn.getAttribute('data-id'),
              destinoBtn.getAttribute('data-lado')
            );
            return;
          }
        }
        nodoActivo = null;
        actualizarEstadoNodosYLineas();
      }
    }

    function manejarPointerUp(e) {
      finalizarDrag(e, false);
    }

    function manejarPointerCancel(e) {
      finalizarDrag(e, true);
    }

    function manejarClickTablero(e) {
      if (suprimirClick) {
        suprimirClick = false;
        return;
      }
      var btn = e.target.closest('.nodo-conectar');
      if (btn) {
        seleccionarPorClic(btn);
      }
    }

    function manejarTeclado(e) {
      if (e.key === 'Escape' && nodoActivo && !bloqueado) {
        e.preventDefault();
        var btnVolver = nodoActivo.el;
        nodoActivo = null;
        estadoLive.textContent = 'Selección cancelada.';
        actualizarEstadoNodosYLineas();
        if (btnVolver) {
          btnVolver.focus();
        }
      }
    }

    tablero.addEventListener('pointerdown', manejarPointerDown);
    tablero.addEventListener('pointermove', manejarPointerMove);
    tablero.addEventListener('pointerup', manejarPointerUp);
    tablero.addEventListener('pointercancel', manejarPointerCancel);
    tablero.addEventListener('click', manejarClickTablero);
    raiz.addEventListener('keydown', manejarTeclado);

    btnLimpiar.addEventListener('click', function () {
      if (bloqueado) {
        return;
      }
      conexiones = {};
      Object.keys(fijos).forEach(function (k) {
        conexiones[k] = fijos[k];
      });
      nodoActivo = null;
      revisionActiva = false;
      if (app.audio) {
        app.audio.reproducir('clic');
      }
      actualizarEstadoNodosYLineas();
    });

    btnComprobar.addEventListener('click', function () {
      if (bloqueado || cantidadConectada() < pares.length) {
        return;
      }

      var todosCorrectos = pares.every(function (par) {
        return conexiones[par.id] === par.id;
      });

      var resultado = alResolver(todosCorrectos);
      revisionActiva = true;

      if (todosCorrectos) {
        revelarSolucion();
      } else if (resultado && !resultado.resuelto) {
        estadoLive.textContent =
          'Algunos pares no coinciden. Corregí los marcados con "Revisar" y volvé a comprobar.';
        actualizarEstadoNodosYLineas();
      } else {
        revelarSolucion();
      }
    });

    function revelarSolucion() {
      bloqueado = true;
      nodoActivo = null;
      revisionActiva = true;
      conexiones = {};
      pares.forEach(function (par) {
        conexiones[par.id] = par.id;
      });

      ['izquierda', 'derecha'].forEach(function (lado) {
        Object.keys(nodosDOM[lado]).forEach(function (id) {
          nodosDOM[lado][id].disabled = true;
        });
      });

      btnComprobar.disabled = true;
      btnLimpiar.disabled = true;
      ayudaBoton.hidden = true;
      estadoLive.textContent = 'Pares correctos revelados en pantalla.';
      estadoLive.classList.add('sr-only');
      actualizarEstadoNodosYLineas();
    }

    var rafResizeId = null;
    var onResize = function () {
      if (rafResizeId !== null) {
        global.cancelAnimationFrame(rafResizeId);
      }
      rafResizeId = global.requestAnimationFrame(function () {
        rafResizeId = null;
        actualizarEstadoNodosYLineas();
      });
    };
    global.addEventListener('resize', onResize);

    var resizeObs = null;
    if (typeof global.ResizeObserver === 'function') {
      resizeObs = new global.ResizeObserver(onResize);
      resizeObs.observe(tablero);
      resizeObs.observe(columnas);
    }

    global.requestAnimationFrame(actualizarEstadoNodosYLineas);

    /** Pista nivel 2: conecta un par correcto y lo deja fijo. */
    function aplicarPista2(accion) {
      if (bloqueado || !accion || accion.tipo !== 'conectar') {
        return false;
      }
      var id = accion.id;
      Object.keys(conexiones).forEach(function (k) {
        if (k === id || conexiones[k] === id) {
          delete conexiones[k];
        }
      });
      conexiones[id] = id;
      fijos[id] = id;
      nodoActivo = null;
      revisionActiva = false;
      ['izquierda', 'derecha'].forEach(function (lado) {
        var nodo = nodosDOM[lado][id];
        if (nodo) {
          nodo.disabled = true;
          nodo.classList.add('is-fijo');
        }
      });
      actualizarEstadoNodosYLineas();
      estadoLive.textContent = 'Pista: un par quedó conectado y fijo. Conectados: ' + cantidadConectada() + ' de ' + pares.length;
      return true;
    }

    return {
      revelarSolucion: revelarSolucion,
      aplicarPista2: aplicarPista2,
      destruir: function () {
        global.removeEventListener('resize', onResize);
        if (rafResizeId !== null) {
          global.cancelAnimationFrame(rafResizeId);
        }
        if (resizeObs) {
          resizeObs.disconnect();
        }
        contenedor.innerHTML = '';
      }
    };
  }

  app.desafios.conectar = {
    render: render
  };
})(window);
