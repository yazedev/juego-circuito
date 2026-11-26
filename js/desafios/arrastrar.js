(function (global) {
  'use strict';

  var app = (global.CircuitoApp = global.CircuitoApp || {});
  app.desafios = app.desafios || {};

  function obtenerEtiquetaItem(item) {
    return item.texto || item.nombre || '';
  }

  function renderClasificar(contenedor, desafio, alResolver) {
    var ui = app.ui;
    var categorias = desafio.categorias || [];
    var elementos = desafio.elementos || [];

    var ubicaciones = {};
    elementos.forEach(function (el) {
      ubicaciones[el.id] = null;
    });

    var bloqueado = false;
    var revisionActiva = false;
    var itemSeleccionadoId = null;
    var dragState = null;
    var suprimirClick = false;
    var tarjetasDOM = {};
    var zonasDOM = {};
    var itemsFijos = {}; // ítems ubicados por la pista nivel 2

    var raiz = ui.crearElemento('div', { className: 'clasificar-wrapper' });

    var instruccion = ui.crearElemento('p', {
      className: 'arrastrar-ayuda',
      text: 'Arrastrá o tocá cada dispositivo y elegí su zona.'
    });

    var estadoLive = ui.crearElemento('p', {
      className: 'arrastrar-estado-live',
      text: 'Dispositivos ubicados: 0 de ' + elementos.length,
      attrs: { 'aria-live': 'polite' }
    });

    var bandejaContenedor = ui.crearElemento('div', {
      className: 'clasificar-bandeja-bloque clasificar-fichas-compactas',
      attrs: { 'data-zona': 'bandeja' }
    });
    bandejaContenedor.appendChild(
      ui.crearElemento('h3', {
        className: 'zona-titulo',
        text: 'Dispositivos por clasificar'
      })
    );
    var listaBandeja = ui.crearElemento('div', { className: 'clasificar-bandeja' });
    bandejaContenedor.appendChild(listaBandeja);

    var zonasContenedor = ui.crearElemento('div', {
      className: 'clasificar-zonas clasificar-zonas-arriba'
    });

    categorias.forEach(function (cat) {
      var zona = ui.crearElemento('div', {
        className: 'zona-destino',
        attrs: {
          'data-categoria': cat.id,
          tabindex: '0',
          role: 'region',
          'aria-label': 'Categoría ' + cat.nombre
        }
      });

      var encabezado = ui.crearElemento('div', { className: 'zona-header' });
      var tituloWrap = ui.crearElemento('div', { className: 'zona-header-titulo' });
      var nombreIconoZona =
        cat.id === 'entrada' || cat.id === 'salida' || cat.id === 'almacenamiento'
          ? cat.id
          : 'almacenamiento';
      var zonaIcono = ui.crearElemento('span', {
        className: 'zona-icono',
        attrs: { 'aria-hidden': 'true' }
      });
      var ilustracionZona =
        app.arte && typeof app.arte.ilustracion === 'function'
          ? app.arte.ilustracion(nombreIconoZona)
          : null;
      if (ilustracionZona) {
        zonaIcono.classList.add('zona-ilustracion');
        zonaIcono.appendChild(ilustracionZona);
      } else {
        zonaIcono.appendChild(ui.crearIconoSVG(nombreIconoZona));
      }
      tituloWrap.appendChild(zonaIcono);
      tituloWrap.appendChild(
        ui.crearElemento('h3', {
          className: 'zona-titulo',
          text: cat.nombre
        })
      );
      encabezado.appendChild(tituloWrap);
      var contador = ui.crearElemento('span', {
        className: 'badge-mono',
        text: '0'
      });
      encabezado.appendChild(contador);

      var listaZona = ui.crearElemento('div', { className: 'zona-contenido' });

      zona.appendChild(encabezado);
      zona.appendChild(listaZona);

      zona.addEventListener('click', function (e) {
        if (bloqueado || !itemSeleccionadoId) {
          return;
        }
        if (e.target.closest('.chip-item')) {
          return;
        }
        asignarItemACategoria(itemSeleccionadoId, cat.id);
      });

      zona.addEventListener('keydown', function (e) {
        if (bloqueado || !itemSeleccionadoId) {
          return;
        }
        if ((e.key === 'Enter' || e.key === ' ') && e.target === zona) {
          e.preventDefault();
          asignarItemACategoria(itemSeleccionadoId, cat.id);
        }
      });

      zonasDOM[cat.id] = { zona: zona, lista: listaZona, contador: contador };
      zonasContenedor.appendChild(zona);
    });

    elementos.forEach(function (item) {
      var etiqueta = obtenerEtiquetaItem(item);
      var ficha = ui.crearElemento('div', {
        className: 'chip-item',
        attrs: {
          'data-id': item.id,
          tabindex: '0',
          role: 'button',
          'aria-pressed': 'false',
          'aria-label': etiqueta
        }
      });
      ficha.style.touchAction = 'none';

      var filaSuperior = ui.crearElemento('div', { className: 'chip-fila' });
      var grip = ui.crearElemento('span', {
        className: 'chip-grip',
        text: '::',
        attrs: { 'aria-hidden': 'true' }
      });
      var hwIcono = item.imagen ? null : ui.crearHwIcono ? ui.crearHwIcono(etiqueta) : null;
      var nombre = ui.crearElemento('span', {
        className: 'chip-texto',
        text: etiqueta
      });
      var foto = item.imagen ? ui.crearFotoDispositivo(item, 'chip-foto') : null;
      var badgeEstado = ui.crearElemento('span', { className: 'chip-estado' });
      filaSuperior.appendChild(grip);
      if (hwIcono) {
        filaSuperior.appendChild(hwIcono);
      }
      filaSuperior.appendChild(nombre);
      filaSuperior.appendChild(badgeEstado);

      var barraRapida = ui.crearElemento('div', {
        className: 'chip-destino-btns chip-acciones-contextuales',
        attrs: { role: 'group', 'aria-label': 'Mover ' + etiqueta + ' a una categoría' }
      });

      categorias.forEach(function (cat) {
        var btnCat = ui.crearElemento('button', {
          className: 'btn-mini',
          text: cat.nombre,
          attrs: {
            type: 'button',
            'data-cat-destino': cat.id,
            'aria-label': 'Mover ' + etiqueta + ' a ' + cat.nombre
          }
        });
        btnCat.addEventListener('pointerdown', function (e) {
          e.stopPropagation();
        });
        btnCat.addEventListener('click', function (e) {
          e.stopPropagation();
          if (bloqueado) {
            return;
          }
          asignarItemACategoria(item.id, cat.id, true);
        });
        barraRapida.appendChild(btnCat);
      });

      if (foto) {
        ficha.classList.add('chip-con-foto');
        ficha.appendChild(foto);
      }
      ficha.appendChild(filaSuperior);
      ficha.appendChild(barraRapida);

      ficha.addEventListener('click', function () {
        if (suprimirClick) {
          suprimirClick = false;
          return;
        }
        if (bloqueado) {
          return;
        }
        alternarSeleccionItem(item);
      });

      ficha.addEventListener('keydown', function (e) {
        if (bloqueado) {
          return;
        }
        if ((e.key === 'Enter' || e.key === ' ') && e.target === ficha) {
          e.preventDefault();
          alternarSeleccionItem(item);
        }
      });

      tarjetasDOM[item.id] = ficha;
    });

    var acciones = ui.crearElemento('div', { className: 'desafio-subacciones' });
    var btnComprobar = ui.crearElemento('button', {
      className: 'btn btn-primario btn-confirmar',
      text: 'Comprobar clasificación',
      attrs: { type: 'button', disabled: 'disabled' }
    });
    acciones.appendChild(btnComprobar);

    var ayudaBoton = ui.crearElemento('p', {
      className: 'clasificar-ayuda-boton conectar-ayuda-boton',
      text: 'Ubicá los ' + elementos.length + ' dispositivos para comprobar'
    });

    raiz.appendChild(instruccion);
    raiz.appendChild(estadoLive);
    raiz.appendChild(zonasContenedor);
    raiz.appendChild(bandejaContenedor);
    raiz.appendChild(acciones);
    raiz.appendChild(ayudaBoton);
    contenedor.appendChild(raiz);

    function alternarSeleccionItem(item) {
      var etiqueta = obtenerEtiquetaItem(item);
      if (itemsFijos[item.id]) {
        estadoLive.textContent = '"' + etiqueta + '" ya quedó ubicado por la pista.';
        return;
      }
      if (itemSeleccionadoId === item.id) {
        itemSeleccionadoId = null;
        estadoLive.textContent = 'Selección cancelada.';
      } else {
        itemSeleccionadoId = item.id;
        if (app.audio) {
          app.audio.reproducir('clic');
        }
        estadoLive.textContent =
          'Seleccionado "' + etiqueta + '". Elegí una categoría destino o presioná Escape.';
      }
      renderizarUbicaciones();
    }

    function asignarItemACategoria(itemId, catId, restaurarFoco) {
      if (bloqueado || itemsFijos[itemId]) {
        return;
      }
      ubicaciones[itemId] = catId;
      itemSeleccionadoId = null;
      revisionActiva = false;
      if (app.audio) {
        app.audio.reproducir('soltar');
      }
      renderizarUbicaciones();
      animarSoltado(tarjetasDOM[itemId], zonasDOM[catId] ? zonasDOM[catId].zona : null);
      if (restaurarFoco && tarjetasDOM[itemId]) {
        tarjetasDOM[itemId].focus();
      }
    }

    /** Efecto imán + pop al ubicar una ficha (solo clases CSS; sin movimiento si se prefiere reducido). */
    function animarSoltado(ficha, zona) {
      [ficha, zona].forEach(function (el) {
        if (!el) {
          return;
        }
        var clase = el === ficha ? 'is-soltado' : 'is-recibe';
        el.classList.remove(clase);
        void el.offsetWidth;
        el.classList.add(clase);
        global.setTimeout(function () {
          el.classList.remove(clase);
        }, 520);
      });
    }

    function renderizarUbicaciones() {
      listaBandeja.innerHTML = '';
      Object.keys(zonasDOM).forEach(function (catId) {
        zonasDOM[catId].lista.innerHTML = '';
      });

      var asignados = 0;

      elementos.forEach(function (item) {
        var ficha = tarjetasDOM[item.id];
        var catActual = ubicaciones[item.id];
        var esSeleccionado = itemSeleccionadoId === item.id;

        ficha.classList.toggle('is-seleccionado', esSeleccionado);
        ficha.setAttribute('aria-pressed', esSeleccionado ? 'true' : 'false');
        ficha.classList.remove('is-correcto', 'is-incorrecto');

        var badgeEstado = ficha.querySelector('.chip-estado');
        if (badgeEstado) {
          badgeEstado.innerHTML = '';
        }

        var btnsMini = ficha.querySelectorAll('.btn-mini');
        Array.prototype.forEach.call(btnsMini, function (b) {
          var dest = b.getAttribute('data-cat-destino');
          b.classList.toggle('is-activa', dest === catActual);
          b.disabled = bloqueado || Boolean(itemsFijos[item.id]);
        });

        if (revisionActiva && catActual) {
          var esCorrecto = catActual === item.categoriaCorrecta;
          ficha.classList.add(esCorrecto ? 'is-correcto' : 'is-incorrecto');
          if (badgeEstado) {
            badgeEstado.appendChild(ui.crearIconoSVG(esCorrecto ? 'check' : 'error'));
            badgeEstado.appendChild(
              document.createTextNode(' ' + (esCorrecto ? 'Correcto' : 'Revisar'))
            );
          }
        }

        if (catActual && zonasDOM[catActual]) {
          asignados += 1;
          zonasDOM[catActual].lista.appendChild(ficha);
        } else {
          listaBandeja.appendChild(ficha);
        }
      });

      Object.keys(zonasDOM).forEach(function (catId) {
        var cantidad = zonasDOM[catId].lista.children.length;
        zonasDOM[catId].contador.textContent = String(cantidad);
        zonasDOM[catId].zona.classList.toggle('is-esperando-destino', Boolean(itemSeleccionadoId));
      });

      var faltantes = elementos.length - asignados;
      btnComprobar.disabled = bloqueado || faltantes > 0;
      ayudaBoton.hidden = bloqueado || faltantes === 0;
      if (faltantes > 0) {
        ayudaBoton.textContent =
          faltantes === 1
            ? 'Falta ubicar 1 dispositivo para habilitar "Comprobar clasificación".'
            : 'Faltan ubicar ' + faltantes + ' dispositivos para habilitar "Comprobar clasificación".';
      }
      if (!revisionActiva && !bloqueado && !itemSeleccionadoId) {
        estadoLive.textContent = 'Dispositivos ubicados: ' + asignados + ' de ' + elementos.length;
      }
    }

    function limpiarResaltadoZonas() {
      bandejaContenedor.classList.remove('is-drop-activo');
      Object.keys(zonasDOM).forEach(function (catId) {
        zonasDOM[catId].zona.classList.remove('is-drop-activo');
      });
    }

    function eliminarGhost() {
      if (dragState && dragState.ghost && dragState.ghost.parentNode) {
        dragState.ghost.parentNode.removeChild(dragState.ghost);
      }
    }

    function manejarPointerDown(e) {
      suprimirClick = false;
      if (bloqueado || (e.button !== undefined && e.button !== 0)) {
        return;
      }
      if (e.target.closest('button.btn-mini')) {
        return;
      }
      var ficha = e.target.closest('.chip-item');
      if (!ficha || itemsFijos[ficha.getAttribute('data-id')]) {
        return;
      }

      var rect = ficha.getBoundingClientRect();
      dragState = {
        pointerId: e.pointerId,
        ficha: ficha,
        itemId: ficha.getAttribute('data-id'),
        startX: e.clientX,
        startY: e.clientY,
        offsetX: e.clientX - rect.left,
        offsetY: e.clientY - rect.top,
        ancho: rect.width,
        arrastrando: false,
        ghost: null
      };

      if (typeof ficha.setPointerCapture === 'function') {
        try {
          ficha.setPointerCapture(e.pointerId);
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
        dragState.ficha.classList.add('is-dragging');

        var ghost = dragState.ficha.cloneNode(true);
        ghost.className = 'chip-item chip-ghost';
        ghost.style.position = 'fixed';
        ghost.style.left = '0';
        ghost.style.top = '0';
        ghost.style.width = dragState.ancho + 'px';
        ghost.style.pointerEvents = 'none';
        ghost.style.zIndex = '9999';
        ghost.style.margin = '0';
        document.body.appendChild(ghost);
        dragState.ghost = ghost;
      }

      if (dragState.arrastrando && dragState.ghost) {
        var gx = e.clientX - dragState.offsetX;
        var gy = e.clientY - dragState.offsetY;
        dragState.ghost.style.transform = 'translate3d(' + gx + 'px, ' + gy + 'px, 0)';

        limpiarResaltadoZonas();
        var bajo = document.elementFromPoint(e.clientX, e.clientY);
        var zona = bajo ? bajo.closest('.zona-destino, .clasificar-bandeja-bloque') : null;
        if (zona) {
          zona.classList.add('is-drop-activo');
        }
      }
    }

    function finalizarDrag(e, cancelado) {
      if (!dragState || e.pointerId !== dragState.pointerId) {
        return;
      }
      var fueArrastre = dragState.arrastrando;
      var ficha = dragState.ficha;
      var itemId = dragState.itemId;

      if (typeof ficha.releasePointerCapture === 'function') {
        try {
          if (ficha.hasPointerCapture && ficha.hasPointerCapture(e.pointerId)) {
            ficha.releasePointerCapture(e.pointerId);
          }
        } catch (err) {}
      }

      ficha.classList.remove('is-dragging');
      eliminarGhost();
      limpiarResaltadoZonas();
      dragState = null;

      if (fueArrastre) {
        suprimirClick = true;
        global.setTimeout(function () {
          suprimirClick = false;
        }, 0);

        if (!cancelado) {
          var bajo = document.elementFromPoint(e.clientX, e.clientY);
          var zonaCat = bajo ? bajo.closest('.zona-destino') : null;
          var zonaBandeja = bajo ? bajo.closest('.clasificar-bandeja-bloque') : null;
          if (zonaCat) {
            asignarItemACategoria(itemId, zonaCat.getAttribute('data-categoria'));
          } else if (zonaBandeja) {
            asignarItemACategoria(itemId, null);
          }
        }
      }
    }

    function manejarTeclado(e) {
      if (e.key === 'Escape' && itemSeleccionadoId && !bloqueado) {
        e.preventDefault();
        var idAnterior = itemSeleccionadoId;
        itemSeleccionadoId = null;
        estadoLive.textContent = 'Selección cancelada.';
        renderizarUbicaciones();
        if (tarjetasDOM[idAnterior]) {
          tarjetasDOM[idAnterior].focus();
        }
      }
    }

    raiz.addEventListener('pointerdown', manejarPointerDown);
    raiz.addEventListener('pointermove', manejarPointerMove);
    raiz.addEventListener('pointerup', function (e) {
      finalizarDrag(e, false);
    });
    raiz.addEventListener('pointercancel', function (e) {
      finalizarDrag(e, true);
    });
    raiz.addEventListener('keydown', manejarTeclado);

    btnComprobar.addEventListener('click', function () {
      if (bloqueado) {
        return;
      }
      var todosAsignados = elementos.every(function (el) {
        return Boolean(ubicaciones[el.id]);
      });
      if (!todosAsignados) {
        return;
      }

      var todosCorrectos = elementos.every(function (el) {
        return ubicaciones[el.id] === el.categoriaCorrecta;
      });

      var resultado = alResolver(todosCorrectos);
      revisionActiva = true;

      if (todosCorrectos) {
        revelarSolucion();
      } else if (resultado && !resultado.resuelto) {
        estadoLive.textContent =
          'Hay dispositivos en la categoría equivocada. Mové los marcados con "Revisar" y volvé a comprobar.';
        renderizarUbicaciones();
      } else {
        revelarSolucion();
      }
    });

    function revelarSolucion() {
      bloqueado = true;
      itemSeleccionadoId = null;
      revisionActiva = true;
      elementos.forEach(function (el) {
        ubicaciones[el.id] = el.categoriaCorrecta;
      });
      renderizarUbicaciones();
      elementos.forEach(function (el) {
        var ficha = tarjetasDOM[el.id];
        ficha.setAttribute('tabindex', '-1');
      });
      ayudaBoton.hidden = true;
      estadoLive.textContent = 'Clasificación correcta mostrada en pantalla.';
      estadoLive.classList.add('sr-only');
    }

    renderizarUbicaciones();

    /** Pista nivel 2: ubica un ítem en su zona correcta, lo fija y resalta la zona. */
    function aplicarPista2(accion) {
      if (bloqueado || !accion || accion.tipo !== 'ubicar') {
        return false;
      }
      var item = null;
      elementos.forEach(function (el) {
        if (el.id === accion.id) {
          item = el;
        }
      });
      if (!item) {
        return false;
      }
      ubicaciones[item.id] = item.categoriaCorrecta;
      itemsFijos[item.id] = true;
      itemSeleccionadoId = null;
      revisionActiva = false;
      renderizarUbicaciones();
      var ficha = tarjetasDOM[item.id];
      if (ficha) {
        ficha.classList.add('is-fijo');
        ficha.setAttribute('aria-disabled', 'true');
        Array.prototype.forEach.call(ficha.querySelectorAll('.btn-mini'), function (b) {
          b.disabled = true;
        });
      }
      var zona = zonasDOM[item.categoriaCorrecta] ? zonasDOM[item.categoriaCorrecta].zona : null;
      animarSoltado(ficha, zona);
      if (zona) {
        zona.classList.add('is-pista');
        global.setTimeout(function () {
          zona.classList.remove('is-pista');
        }, 2400);
      }
      estadoLive.textContent = 'Pista: "' + obtenerEtiquetaItem(item) + '" quedó ubicado en su zona.';
      return true;
    }

    return {
      revelarSolucion: revelarSolucion,
      aplicarPista2: aplicarPista2,
      destruir: function () {
        eliminarGhost();
        dragState = null;
        contenedor.innerHTML = '';
      }
    };
  }

  function renderOrdenar(contenedor, desafio, alResolver) {
    var ui = app.ui;
    var pasosOrdenados = (desafio.pasos || []).slice();
    var idFijo = null; // paso fijado en la posición 1 por la pista nivel 2
    var bloqueado = false;
    var revisionActiva = false;
    var dragState = null;

    var raiz = ui.crearElemento('div', { className: 'ordenar-wrapper' });

    var instruccion = ui.crearElemento('p', {
      className: 'arrastrar-ayuda',
      text: 'Ordená los pasos del 1 al ' + pasosOrdenados.length + '. Podés arrastrar cada tarjeta verticalmente o usar los botones Subir y Bajar.'
    });

    var estadoLive = ui.crearElemento('p', {
      className: 'arrastrar-estado-live',
      text: 'Ordená la secuencia y presioná "Comprobar orden".',
      attrs: { 'aria-live': 'polite' }
    });

    var lista = ui.crearElemento('ol', {
      className: 'ordenar-lista',
      attrs: { 'aria-label': 'Pasos ordenables' }
    });

    var filasDOM = {};

    pasosOrdenados.forEach(function (paso) {
      var li = ui.crearElemento('li', {
        className: 'ordenar-item',
        attrs: { 'data-id': paso.id }
      });
      li.style.touchAction = 'none';

      var handle = ui.crearElemento('span', {
        className: 'ordenar-handle',
        text: '::',
        attrs: { 'aria-hidden': 'true' }
      });

      var num = ui.crearElemento('span', {
        className: 'ordenar-num',
        text: '1'
      });

      var texto = ui.crearElemento('span', {
        className: 'ordenar-texto',
        text: paso.texto
      });

      var badgeEstado = ui.crearElemento('span', { className: 'ordenar-estado' });

      var controles = ui.crearElemento('div', { className: 'ordenar-controles' });
      var btnSubir = ui.crearElemento('button', {
        className: 'btn-mover-arriba',
        attrs: {
          type: 'button',
          'data-accion': 'subir',
          'aria-label': 'Subir paso: ' + paso.texto,
          title: 'Subir'
        }
      });
      btnSubir.appendChild(ui.crearIconoSVG('arriba'));

      var btnBajar = ui.crearElemento('button', {
        className: 'btn-mover-abajo',
        attrs: {
          type: 'button',
          'data-accion': 'bajar',
          'aria-label': 'Bajar paso: ' + paso.texto,
          title: 'Bajar'
        }
      });
      btnBajar.appendChild(ui.crearIconoSVG('abajo'));

      btnSubir.addEventListener('pointerdown', function (e) {
        e.stopPropagation();
      });
      btnBajar.addEventListener('pointerdown', function (e) {
        e.stopPropagation();
      });

      btnSubir.addEventListener('click', function () {
        moverPaso(paso.id, -1, 'subir');
      });
      btnBajar.addEventListener('click', function () {
        moverPaso(paso.id, 1, 'bajar');
      });

      controles.appendChild(btnSubir);
      controles.appendChild(btnBajar);

      var filaMain = ui.crearElemento('div', { className: 'ordenar-fila-main' });
      var hwIcono = ui.crearHwIcono ? ui.crearHwIcono(paso.texto) : null;
      filaMain.appendChild(num);
      if (hwIcono) {
        filaMain.appendChild(hwIcono);
      }
      filaMain.appendChild(texto);
      filaMain.appendChild(badgeEstado);

      li.appendChild(handle);
      li.appendChild(filaMain);
      li.appendChild(controles);

      filasDOM[paso.id] = {
        li: li,
        num: num,
        estado: badgeEstado,
        btnSubir: btnSubir,
        btnBajar: btnBajar
      };
    });

    var acciones = ui.crearElemento('div', { className: 'desafio-subacciones' });
    var btnComprobar = ui.crearElemento('button', {
      className: 'btn btn-primario btn-confirmar',
      text: 'Comprobar orden',
      attrs: { type: 'button' }
    });
    acciones.appendChild(btnComprobar);

    raiz.appendChild(instruccion);
    raiz.appendChild(estadoLive);
    raiz.appendChild(lista);
    raiz.appendChild(acciones);
    contenedor.appendChild(raiz);

    function moverPaso(pasoId, delta, focoAccion) {
      if (bloqueado || pasoId === idFijo) {
        return;
      }
      var idx = -1;
      for (var i = 0; i < pasosOrdenados.length; i++) {
        if (pasosOrdenados[i].id === pasoId) {
          idx = i;
          break;
        }
      }
      var nuevoIdx = idx + delta;
      if (idx < 0 || nuevoIdx < 0 || nuevoIdx >= pasosOrdenados.length || (idFijo && nuevoIdx === 0)) {
        return;
      }

      var temp = pasosOrdenados[idx];
      pasosOrdenados[idx] = pasosOrdenados[nuevoIdx];
      pasosOrdenados[nuevoIdx] = temp;

      revisionActiva = false;
      if (app.audio) {
        app.audio.reproducir('clic');
      }
      renderizarLista();
      estadoLive.textContent =
        'Paso "' + temp.texto + '" movido a la posición ' + (nuevoIdx + 1) + '.';

      if (focoAccion && filasDOM[pasoId]) {
        var botonFoco =
          focoAccion === 'subir' ? filasDOM[pasoId].btnSubir : filasDOM[pasoId].btnBajar;
        if (botonFoco && !botonFoco.disabled) {
          botonFoco.focus();
        } else {
          var alternativo =
            focoAccion === 'subir' ? filasDOM[pasoId].btnBajar : filasDOM[pasoId].btnSubir;
          if (alternativo && !alternativo.disabled) {
            alternativo.focus();
          }
        }
      }
    }

    function renderizarLista() {
      // El paso fijado por la pista siempre vuelve a la posición 1 (también tras arrastrar)
      if (idFijo && pasosOrdenados[0] && pasosOrdenados[0].id !== idFijo) {
        var fijo = pasosOrdenados.filter(function (p) {
          return p.id === idFijo;
        })[0];
        pasosOrdenados = [fijo].concat(
          pasosOrdenados.filter(function (p) {
            return p.id !== idFijo;
          })
        );
      }
      lista.innerHTML = '';
      pasosOrdenados.forEach(function (paso, idx) {
        var fila = filasDOM[paso.id];
        fila.num.textContent = String(idx + 1);
        fila.li.classList.remove('is-correcto', 'is-incorrecto');
        fila.estado.innerHTML = '';

        var esFijo = paso.id === idFijo;
        fila.btnSubir.disabled = bloqueado || esFijo || idx === 0 || (Boolean(idFijo) && idx === 1);
        fila.btnBajar.disabled = bloqueado || esFijo || idx === pasosOrdenados.length - 1;
        fila.li.classList.toggle('is-fijo', esFijo);

        if (revisionActiva) {
          var esPosicionCorrecta = paso.ordenCorrecto === idx + 1;
          fila.li.classList.add(esPosicionCorrecta ? 'is-correcto' : 'is-incorrecto');
          fila.estado.appendChild(ui.crearIconoSVG(esPosicionCorrecta ? 'check' : 'error'));
          fila.estado.appendChild(
            document.createTextNode(' ' + (esPosicionCorrecta ? 'Correcto' : 'Mover'))
          );
        } else if (esFijo) {
          fila.estado.appendChild(ui.crearIconoSVG('check'));
          fila.estado.appendChild(document.createTextNode(' Fijado'));
        }

        lista.appendChild(fila.li);
      });

      btnComprobar.disabled = bloqueado;
    }

    function manejarPointerDown(e) {
      if (bloqueado || (e.button !== undefined && e.button !== 0)) {
        return;
      }
      if (e.target.closest('button')) {
        return;
      }
      var li = e.target.closest('.ordenar-item');
      if (!li || li.getAttribute('data-id') === idFijo) {
        return;
      }

      dragState = {
        pointerId: e.pointerId,
        li: li,
        pasoId: li.getAttribute('data-id'),
        startY: e.clientY,
        ultimoY: e.clientY,
        arrastrando: false
      };

      if (typeof lista.setPointerCapture === 'function') {
        try {
          lista.setPointerCapture(e.pointerId);
        } catch (err) {}
      }
    }

    function manejarPointerMove(e) {
      if (!dragState || e.pointerId !== dragState.pointerId) {
        return;
      }
      var dy = e.clientY - dragState.startY;
      if (!dragState.arrastrando && Math.abs(dy) >= 6) {
        dragState.arrastrando = true;
        dragState.li.classList.add('is-dragging');
      }

      if (!dragState.arrastrando) {
        return;
      }

      var deltaLocal = e.clientY - dragState.ultimoY;
      dragState.li.style.transform = 'translate3d(0, ' + deltaLocal + 'px, 0)';

      var idxActual = -1;
      for (var i = 0; i < pasosOrdenados.length; i++) {
        if (pasosOrdenados[i].id === dragState.pasoId) {
          idxActual = i;
          break;
        }
      }
      if (idxActual < 0) {
        return;
      }

      if (idxActual > 0) {
        var anteriorLi = filasDOM[pasosOrdenados[idxActual - 1].id].li;
        var rectAnt = anteriorLi.getBoundingClientRect();
        if (e.clientY < rectAnt.top + rectAnt.height / 2) {
          var tmpUp = pasosOrdenados[idxActual];
          pasosOrdenados[idxActual] = pasosOrdenados[idxActual - 1];
          pasosOrdenados[idxActual - 1] = tmpUp;
          revisionActiva = false;
          renderizarLista();
          dragState.ultimoY = e.clientY;
          dragState.li.style.transform = 'translate3d(0, 0, 0)';
          return;
        }
      }

      if (idxActual < pasosOrdenados.length - 1) {
        var siguienteLi = filasDOM[pasosOrdenados[idxActual + 1].id].li;
        var rectSig = siguienteLi.getBoundingClientRect();
        if (e.clientY > rectSig.top + rectSig.height / 2) {
          var tmpDown = pasosOrdenados[idxActual];
          pasosOrdenados[idxActual] = pasosOrdenados[idxActual + 1];
          pasosOrdenados[idxActual + 1] = tmpDown;
          revisionActiva = false;
          renderizarLista();
          dragState.ultimoY = e.clientY;
          dragState.li.style.transform = 'translate3d(0, 0, 0)';
        }
      }
    }

    function finalizarDrag(e) {
      if (!dragState || e.pointerId !== dragState.pointerId) {
        return;
      }
      var li = dragState.li;
      if (typeof lista.releasePointerCapture === 'function') {
        try {
          if (lista.hasPointerCapture && lista.hasPointerCapture(e.pointerId)) {
            lista.releasePointerCapture(e.pointerId);
          }
        } catch (err) {}
      }
      li.classList.remove('is-dragging');
      li.style.transform = '';
      if (dragState.arrastrando && app.audio) {
        app.audio.reproducir('clic');
      }
      dragState = null;
    }

    lista.addEventListener('pointerdown', manejarPointerDown);
    lista.addEventListener('pointermove', manejarPointerMove);
    lista.addEventListener('pointerup', finalizarDrag);
    lista.addEventListener('pointercancel', finalizarDrag);

    btnComprobar.addEventListener('click', function () {
      if (bloqueado) {
        return;
      }
      var todosEnOrden = pasosOrdenados.every(function (paso, idx) {
        return paso.ordenCorrecto === idx + 1;
      });

      var resultado = alResolver(todosEnOrden);
      revisionActiva = true;

      if (todosEnOrden) {
        revelarSolucion();
      } else if (resultado && !resultado.resuelto) {
        estadoLive.textContent =
          'El orden todavía no coincide. Ajustá los pasos marcados con "Mover" y volvé a comprobar.';
        renderizarLista();
      } else {
        revelarSolucion();
      }
    });

    function revelarSolucion() {
      bloqueado = true;
      revisionActiva = true;
      pasosOrdenados.sort(function (a, b) {
        return a.ordenCorrecto - b.ordenCorrecto;
      });
      renderizarLista();
      estadoLive.textContent = 'Orden correcto mostrado en pantalla.';
      estadoLive.classList.add('sr-only');
    }

    renderizarLista();

    /** Pista nivel 2: revela y fija el primer paso de la secuencia. */
    function aplicarPista2(accion) {
      if (bloqueado || !accion || accion.tipo !== 'fijarPrimero') {
        return false;
      }
      idFijo = accion.id;
      revisionActiva = false;
      renderizarLista();
      estadoLive.textContent = 'Pista: el primer paso quedó fijado en la posición 1.';
      return true;
    }

    return {
      revelarSolucion: revelarSolucion,
      aplicarPista2: aplicarPista2,
      destruir: function () {
        dragState = null;
        contenedor.innerHTML = '';
      }
    };
  }

  app.desafios.arrastrar = {
    render: function (contenedor, desafio, alResolver) {
      contenedor.innerHTML = '';
      if (desafio.tipo === 'ordenar') {
        return renderOrdenar(contenedor, desafio, alResolver);
      }
      return renderClasificar(contenedor, desafio, alResolver);
    }
  };
})(window);
