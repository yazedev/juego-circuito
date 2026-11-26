(function (global) {
  'use strict';

  var app = (global.CircuitoApp = global.CircuitoApp || {});

  var abierto = false;
  var focoPrevio = null;

  function obtenerModal() {
    return document.getElementById('modal-ajustes');
  }

  function focables(modal) {
    return Array.prototype.slice
      .call(
        modal.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      )
      .filter(function (el) {
        return !el.hidden && el.offsetParent !== null;
      });
  }

  function manejarTeclado(e) {
    var modal = obtenerModal();
    if (!abierto || !modal) {
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      cerrar();
      return;
    }
    if (e.key === 'Tab') {
      var lista = focables(modal);
      if (!lista.length) {
        return;
      }
      var primero = lista[0];
      var ultimo = lista[lista.length - 1];
      if (e.shiftKey && document.activeElement === primero) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primero.focus();
      }
    }
  }

  function abrir(origen) {
    var modal = obtenerModal();
    if (!modal || abierto) {
      return;
    }
    focoPrevio = origen || document.activeElement;
    abierto = true;
    modal.hidden = false;
    document.addEventListener('keydown', manejarTeclado);
    var seleccionado = modal.querySelector('.tema-swatch[aria-pressed="true"]');
    var destino = seleccionado || focables(modal)[0];
    if (destino) {
      destino.focus();
    }
  }

  function cerrar() {
    var modal = obtenerModal();
    if (!modal || !abierto) {
      return;
    }
    abierto = false;
    modal.hidden = true;
    document.removeEventListener('keydown', manejarTeclado);
    if (focoPrevio && typeof focoPrevio.focus === 'function') {
      focoPrevio.focus();
    }
    focoPrevio = null;
  }

  /* ---------------- Sonido: silenciar + 3 volúmenes ---------------- */

  function textoPorcentaje(v) {
    return Math.round(v * 100) + ' %';
  }

  function sincronizarSonido(activo, volumenes) {
    var btnSilenciar = document.getElementById('btn-ajustes-silenciar');
    if (btnSilenciar) {
      btnSilenciar.textContent = activo ? 'Silenciar' : 'Activar sonido';
      btnSilenciar.classList.toggle('is-activo', activo);
    }
    var btnInicio = document.getElementById('btn-activar-sonido');
    if (btnInicio) {
      btnInicio.setAttribute('aria-pressed', activo ? 'true' : 'false');
      var texto = btnInicio.querySelector('.btn-activar-sonido-texto');
      if (texto) {
        texto.textContent = activo ? 'Sonido activado' : 'Activar sonido';
      }
      var icono = btnInicio.querySelector('.icono-svg');
      if (icono && app.ui) {
        icono.innerHTML = '';
        icono.appendChild(app.ui.crearIconoSVG(activo ? 'sonido-on' : 'sonido-off'));
      }
    }
    if (app.ui) {
      app.ui.actualizarBotonSonido(activo);
    }
    ['general', 'musica', 'efectos'].forEach(function (canal) {
      var slider = document.getElementById('vol-' + canal);
      var salida = document.getElementById('vol-' + canal + '-valor');
      var v = volumenes[canal];
      if (slider && document.activeElement !== slider) {
        slider.value = String(Math.round(v * 100));
      }
      if (slider) {
        slider.setAttribute('aria-valuetext', textoPorcentaje(v));
      }
      if (salida) {
        salida.textContent = textoPorcentaje(v);
      }
    });
  }

  function inicializarSonido() {
    if (!app.audio) {
      return;
    }
    app.audio.alCambiar(sincronizarSonido);
    ['general', 'musica', 'efectos'].forEach(function (canal) {
      var slider = document.getElementById('vol-' + canal);
      if (!slider) {
        return;
      }
      slider.addEventListener('input', function () {
        app.audio.establecerVolumen(canal, Number(slider.value) / 100);
      });
      slider.addEventListener('change', function () {
        app.audio.reproducir(canal === 'musica' ? 'pista' : 'clic');
      });
    });
    var btnSilenciar = document.getElementById('btn-ajustes-silenciar');
    if (btnSilenciar) {
      btnSilenciar.addEventListener('click', function () {
        app.audio.alternar();
      });
    }
    var btnInicio = document.getElementById('btn-activar-sonido');
    if (btnInicio) {
      btnInicio.addEventListener('click', function () {
        app.audio.alternar();
      });
    }
    sincronizarSonido(app.audio.estaActivo(), app.audio.obtenerVolumenes());
  }

  function inicializar() {
    inicializarSonido();
    var modal = obtenerModal();
    var btnAbrir = document.getElementById('btn-ajustes');
    var btnCerrar = document.getElementById('btn-cerrar-ajustes');
    if (!modal) {
      return;
    }
    if (app.temas) {
      app.temas.montarSelector(
        document.getElementById('selector-temas'),
        document.getElementById('ajustes-anuncio')
      );
    }
    if (btnAbrir) {
      btnAbrir.addEventListener('click', function () {
        if (app.audio) {
          app.audio.reproducir('clic');
        }
        abrir(btnAbrir);
      });
    }
    if (btnCerrar) {
      btnCerrar.addEventListener('click', function () {
        if (app.audio) {
          app.audio.reproducir('clic');
        }
        cerrar();
      });
    }
    modal.addEventListener('click', function (e) {
      if (e.target === modal) {
        cerrar();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inicializar);
  } else {
    inicializar();
  }

  app.ajustes = {
    abrir: abrir,
    cerrar: cerrar
  };
})(window);
