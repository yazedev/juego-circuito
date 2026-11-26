(function (global) {
  'use strict';

  var app = (global.CircuitoApp = global.CircuitoApp || {});
  app.desafios = app.desafios || {};

  function marcarOpcion(btn, esCorrecta, etiqueta) {
    var ui = app.ui;
    btn.classList.remove('is-correcta', 'is-incorrecta', 'is-seleccionada');
    btn.classList.add(esCorrecta ? 'is-correcta' : 'is-incorrecta');

    var estado = btn.querySelector('.opcion-estado');
    if (estado) {
      estado.innerHTML = '';
      estado.appendChild(ui.crearIconoSVG(esCorrecta ? 'check' : 'error'));
      estado.appendChild(document.createTextNode(' ' + etiqueta));
    }
  }

  function render(contenedor, desafio, alResolver) {
    var ui = app.ui;
    contenedor.innerHTML = '';

    var lista = ui.crearElemento('div', {
      className: 'opciones-grid',
      attrs: { role: 'group', 'aria-label': 'Opciones de respuesta' }
    });

    var bloqueado = false;
    var botones = [];

    (desafio.opciones || []).forEach(function (opcion, idx) {
      var btn = ui.crearElemento('button', {
        className: 'opcion-btn',
        attrs: {
          type: 'button',
          'data-id': opcion.id
        }
      });

      var letra = ui.crearElemento('span', {
        className: 'opcion-icono',
        text: String.fromCharCode(65 + idx),
        attrs: { 'aria-hidden': 'true' }
      });
      var hwIcono = null;
      if (opcion.icono && app.arte && typeof app.arte.icono === 'function') {
        var svgIcono = app.arte.icono(opcion.icono);
        if (svgIcono) {
          hwIcono = ui.crearElemento('span', {
            className: 'hw-icono opcion-hw-grande',
            attrs: { 'aria-hidden': 'true' }
          });
          hwIcono.appendChild(svgIcono);
        }
      }
      if (!hwIcono && ui.crearHwIcono) {
        hwIcono = ui.crearHwIcono(opcion.texto);
      }
      var estado = ui.crearElemento('span', {
        className: 'opcion-estado'
      });

      btn.appendChild(letra);
      if (hwIcono) {
        btn.appendChild(hwIcono);
      }
      if (opcion.corto) {
        // Palabra clave visible; el texto completo queda para lectores de pantalla
        // y se muestra en pantalla cuando se revela la solución.
        btn.classList.add('opcion-btn--corta');
        var cuerpo = ui.crearElemento('span', { className: 'opcion-cuerpo' });
        cuerpo.appendChild(
          ui.crearElemento('span', {
            className: 'opcion-texto opcion-corto',
            text: opcion.corto,
            attrs: { 'aria-hidden': 'true' }
          })
        );
        cuerpo.appendChild(
          ui.crearElemento('span', { className: 'sr-only', text: opcion.texto })
        );
        cuerpo.appendChild(
          ui.crearElemento('span', {
            className: 'opcion-detalle',
            text: opcion.texto,
            attrs: { 'aria-hidden': 'true' }
          })
        );
        btn.appendChild(cuerpo);
      } else {
        btn.appendChild(
          ui.crearElemento('span', {
            className: 'opcion-texto',
            text: opcion.texto
          })
        );
      }
      btn.appendChild(estado);

      btn.addEventListener('click', function () {
        if (bloqueado) {
          return;
        }
        if (app.audio) {
          app.audio.reproducir('clic');
        }

        var esCorrecto = opcion.id === desafio.respuestaCorrecta;
        var resultado = alResolver(esCorrecto);

        if (esCorrecto) {
          marcarOpcion(btn, true, 'Correcta');
          revelarSolucion();
        } else if (resultado && !resultado.resuelto) {
          marcarOpcion(btn, false, 'Incorrecta');
          btn.disabled = true;
          btn.classList.add('is-bloqueada');
        } else {
          marcarOpcion(btn, false, 'Incorrecta');
          revelarSolucion();
        }
      });

      botones.push(btn);
      lista.appendChild(btn);
    });

    contenedor.appendChild(lista);

    function revelarSolucion() {
      bloqueado = true;
      lista.classList.add('is-revelada');
      botones.forEach(function (btn) {
        var id = btn.getAttribute('data-id');
        btn.disabled = true;
        btn.classList.add('is-bloqueada');
        if (id === desafio.respuestaCorrecta) {
          marcarOpcion(btn, true, 'Correcta');
        }
      });
    }

    /** Pista nivel 2: descarta opciones incorrectas. */
    function aplicarPista2(accion) {
      if (bloqueado || !accion || accion.tipo !== 'descartar') {
        return false;
      }
      botones.forEach(function (btn) {
        var id = btn.getAttribute('data-id');
        if (accion.ids.indexOf(id) !== -1 && id !== desafio.respuestaCorrecta) {
          ui.marcarDescartada(btn);
        }
      });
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

  app.desafios.opcion = {
    render: render
  };
})(window);
