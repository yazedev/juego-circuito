(function (global) {
  'use strict';

  var app = (global.CircuitoApp = global.CircuitoApp || {});
  app.desafios = app.desafios || {};

  function crearBotonVF(valor, etiqueta) {
    var ui = app.ui;
    var btn = ui.crearElemento('button', {
      className: 'opcion-btn vf-opcion',
      attrs: {
        type: 'button',
        'data-valor': String(valor),
        'aria-pressed': 'false'
      }
    });

    var icono = ui.crearElemento('span', {
      className: 'opcion-icono vf-icono-grande',
      attrs: { 'aria-hidden': 'true' }
    });
    var svgIcono = ui.crearIconoSVG(valor ? 'check' : 'error');
    svgIcono.setAttribute('width', '40');
    svgIcono.setAttribute('height', '40');
    icono.appendChild(svgIcono);

    var texto = ui.crearElemento('span', {
      className: 'opcion-texto vf-etiqueta-grande',
      text: etiqueta
    });
    texto.style.fontSize = '20px';

    var estado = ui.crearElemento('span', {
      className: 'opcion-estado'
    });

    btn.appendChild(icono);
    btn.appendChild(texto);
    btn.appendChild(estado);
    return btn;
  }

  function marcarEstadoBoton(btn, esCorrecta, etiquetaEstado) {
    var ui = app.ui;
    btn.classList.remove('is-correcta', 'is-incorrecta', 'is-seleccionada');
    btn.classList.add(esCorrecta ? 'is-correcta' : 'is-incorrecta');

    var estado = btn.querySelector('.opcion-estado');
    if (estado) {
      estado.innerHTML = '';
      estado.appendChild(ui.crearIconoSVG(esCorrecta ? 'check' : 'error'));
      estado.appendChild(document.createTextNode(' ' + etiquetaEstado));
    }
  }

  function limpiarEstadoBoton(btn) {
    if (btn.classList.contains('is-descartada')) {
      return;
    }
    btn.classList.remove('is-correcta', 'is-incorrecta');
    var estado = btn.querySelector('.opcion-estado');
    if (estado) {
      estado.innerHTML = '';
    }
  }

  function renderVFSimple(contenedor, desafio, alResolver) {
    var ui = app.ui;
    var grid = ui.crearElemento('div', {
      className: 'vf-grid',
      attrs: { role: 'group', 'aria-label': 'Opciones Verdadero o Falso' }
    });

    var btnVerdadero = crearBotonVF(true, 'Verdadero');
    var btnFalso = crearBotonVF(false, 'Falso');
    var botones = [btnVerdadero, btnFalso];
    var bloqueado = false;

    function manejarSeleccion(valor, btn) {
      if (bloqueado) {
        return;
      }
      if (app.audio) {
        app.audio.reproducir('clic');
      }

      var esCorrecto = valor === Boolean(desafio.respuestaCorrecta);
      var resultado = alResolver(esCorrecto);

      if (esCorrecto) {
        marcarEstadoBoton(btn, true, 'Correcta');
        revelarSolucion();
      } else if (resultado && !resultado.resuelto) {
        marcarEstadoBoton(btn, false, 'Incorrecta');
        btn.disabled = true;
      } else {
        marcarEstadoBoton(btn, false, 'Incorrecta');
        revelarSolucion();
      }
    }

    btnVerdadero.addEventListener('click', function () {
      manejarSeleccion(true, btnVerdadero);
    });
    btnFalso.addEventListener('click', function () {
      manejarSeleccion(false, btnFalso);
    });

    grid.appendChild(btnVerdadero);
    grid.appendChild(btnFalso);
    contenedor.appendChild(grid);

    function revelarSolucion() {
      bloqueado = true;
      botones.forEach(function (b) {
        var val = b.getAttribute('data-valor') === 'true';
        b.disabled = true;
        b.classList.add('is-bloqueada');
        if (val === Boolean(desafio.respuestaCorrecta)) {
          marcarEstadoBoton(b, true, 'Correcta');
        }
      });
    }

    return {
      revelarSolucion: revelarSolucion,
      destruir: function () {
        contenedor.innerHTML = '';
      }
    };
  }

  function renderVFJustificar(contenedor, desafio, alResolver) {
    var ui = app.ui;
    var vfSeleccion = null;
    var justSeleccion = null;
    var bloqueado = false;

    var wrapper = ui.crearElemento('div', { className: 'vf-justificar-bloque' });

    var instruccion = ui.crearElemento('p', { className: 'desafio-instruccion' });
    instruccion.appendChild(ui.crearIconoSVG('info'));
    instruccion.appendChild(
      ui.crearElemento('span', {
        text: 'Completá los 2 pasos y luego presioná "Comprobar respuesta".'
      })
    );
    wrapper.appendChild(instruccion);

    var paso1 = ui.crearElemento('div', { className: 'vf-paso-1' });
    var paso1Titulo = ui.crearElemento('p', {
      className: 'paso-etiqueta',
      text: '1. Elegí si la afirmación es Verdadera o Falsa:'
    });
    var gridVF = ui.crearElemento('div', {
      className: 'vf-grid',
      attrs: { role: 'radiogroup', 'aria-label': 'Paso 1: Verdadero o Falso' }
    });

    var btnVerdadero = crearBotonVF(true, 'Verdadero');
    var btnFalso = crearBotonVF(false, 'Falso');
    var botonesVF = [btnVerdadero, btnFalso];

    botonesVF.forEach(function (b) {
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', 'false');
    });

    paso1.appendChild(paso1Titulo);
    paso1.appendChild(gridVF);

    var paso2 = ui.crearElemento('div', { className: 'vf-paso-2' });
    var paso2Titulo = ui.crearElemento('p', {
      className: 'paso-etiqueta',
      text: '2. Elegí la justificación técnica correcta:'
    });
    var listaJust = ui.crearElemento('div', {
      className: 'opciones-grid',
      attrs: { role: 'radiogroup', 'aria-label': 'Paso 2: Justificación' }
    });

    var botonesJust = [];
    (desafio.justificaciones || []).forEach(function (just, idx) {
      var btn = ui.crearElemento('button', {
        className: 'opcion-btn',
        attrs: {
          type: 'button',
          role: 'radio',
          'aria-checked': 'false',
          'data-id': just.id
        }
      });

      var letra = ui.crearElemento('span', {
        className: 'opcion-icono',
        text: String.fromCharCode(65 + idx),
        attrs: { 'aria-hidden': 'true' }
      });
      var texto = ui.crearElemento('span', {
        className: 'opcion-texto',
        text: just.texto
      });
      var estado = ui.crearElemento('span', {
        className: 'opcion-estado'
      });

      btn.appendChild(letra);
      btn.appendChild(texto);
      btn.appendChild(estado);

      btn.addEventListener('click', function () {
        if (bloqueado) {
          return;
        }
        if (app.audio) {
          app.audio.reproducir('clic');
        }
        justSeleccion = just.id;
        botonesJust.forEach(function (otro) {
          limpiarEstadoBoton(otro);
          var sel = otro === btn;
          otro.classList.toggle('is-seleccionada', sel);
          otro.setAttribute('aria-checked', sel ? 'true' : 'false');
        });
        actualizarBotonComprobar();
      });

      botonesJust.push(btn);
      listaJust.appendChild(btn);
    });

    paso2.appendChild(paso2Titulo);
    paso2.appendChild(listaJust);

    var acciones = ui.crearElemento('div', { className: 'desafio-subacciones' });
    var btnComprobar = ui.crearElemento('button', {
      className: 'btn btn-primario btn-confirmar',
      text: 'Comprobar respuesta',
      attrs: { type: 'button', disabled: 'disabled' }
    });
    acciones.appendChild(btnComprobar);

    function actualizarBotonComprobar() {
      btnComprobar.disabled = bloqueado || vfSeleccion === null || justSeleccion === null;
    }

    botonesVF.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (bloqueado) {
          return;
        }
        if (app.audio) {
          app.audio.reproducir('clic');
        }
        vfSeleccion = btn.getAttribute('data-valor') === 'true';
        botonesVF.forEach(function (otro) {
          limpiarEstadoBoton(otro);
          var sel = otro === btn;
          otro.classList.toggle('is-seleccionada', sel);
          otro.setAttribute('aria-pressed', sel ? 'true' : 'false');
          otro.setAttribute('aria-checked', sel ? 'true' : 'false');
        });
        actualizarBotonComprobar();
      });
    });

    btnComprobar.addEventListener('click', function () {
      if (bloqueado || vfSeleccion === null || justSeleccion === null) {
        return;
      }

      var vfCorrecto = vfSeleccion === Boolean(desafio.respuestaVF);
      var justCorrecta = justSeleccion === desafio.justificacionCorrecta;
      var esCorrecto = vfCorrecto && justCorrecta;

      var resultado = alResolver(esCorrecto);

      if (esCorrecto) {
        revelarSolucion();
      } else if (resultado && !resultado.resuelto) {
        botonesVF.forEach(function (b) {
          var val = b.getAttribute('data-valor') === 'true';
          if (val === vfSeleccion) {
            marcarEstadoBoton(b, vfCorrecto, vfCorrecto ? 'Correcta' : 'Revisar');
          }
        });
        botonesJust.forEach(function (b) {
          if (b.getAttribute('data-id') === justSeleccion) {
            marcarEstadoBoton(b, justCorrecta, justCorrecta ? 'Correcta' : 'Revisar');
          }
        });
      } else {
        revelarSolucion();
      }
    });

    function revelarSolucion() {
      bloqueado = true;
      btnComprobar.disabled = true;

      botonesVF.forEach(function (b) {
        var val = b.getAttribute('data-valor') === 'true';
        b.disabled = true;
        b.classList.add('is-bloqueada');
        if (val === Boolean(desafio.respuestaVF)) {
          marcarEstadoBoton(b, true, 'Correcta');
        } else if (val === vfSeleccion) {
          marcarEstadoBoton(b, false, 'Incorrecta');
        }
      });

      botonesJust.forEach(function (b) {
        var id = b.getAttribute('data-id');
        b.disabled = true;
        b.classList.add('is-bloqueada');
        if (id === desafio.justificacionCorrecta) {
          marcarEstadoBoton(b, true, 'Correcta');
        } else if (id === justSeleccion) {
          marcarEstadoBoton(b, false, 'Incorrecta');
        }
      });
    }

    gridVF.appendChild(btnVerdadero);
    gridVF.appendChild(btnFalso);
    wrapper.appendChild(paso1);
    wrapper.appendChild(paso2);
    wrapper.appendChild(acciones);
    contenedor.appendChild(wrapper);

    /** Pista nivel 2: descarta justificaciones incorrectas. */
    function aplicarPista2(accion) {
      if (bloqueado || !accion || accion.tipo !== 'descartar') {
        return false;
      }
      botonesJust.forEach(function (btn) {
        var id = btn.getAttribute('data-id');
        if (accion.ids.indexOf(id) !== -1 && id !== desafio.justificacionCorrecta) {
          ui.marcarDescartada(btn);
          if (justSeleccion === id) {
            justSeleccion = null;
          }
        }
      });
      actualizarBotonComprobar();
      return true;
    }

    return {
      revelarSolucion: revelarSolucion,
      aplicarPista2: aplicarPista2,
      destruir: function () {
        contenedor.innerHTML = '';
      }
    };
  }

  app.desafios.vf = {
    render: function (contenedor, desafio, alResolver) {
      contenedor.innerHTML = '';
      if (desafio.tipo === 'vf_justificar') {
        return renderVFJustificar(contenedor, desafio, alResolver);
      }
      return renderVFSimple(contenedor, desafio, alResolver);
    }
  };
})(window);
