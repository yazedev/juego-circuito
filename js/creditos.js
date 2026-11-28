(function (global) {
  'use strict';

  var app = (global.CircuitoApp = global.CircuitoApp || {});

  var abierto = false;
  var focoPrevio = null;

  function obtenerModal() {
    return document.getElementById('modal-creditos');
  }

  function focables(modal) {
    return Array.prototype.slice
      .call(modal.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'))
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
    var btnCerrar = document.getElementById('btn-cerrar-creditos');
    if (btnCerrar) {
      btnCerrar.focus();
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

  function clic() {
    if (app.audio) {
      app.audio.reproducir('clic');
    }
  }

  function inicializar() {
    var modal = obtenerModal();
    if (!modal) {
      return;
    }
    Array.prototype.forEach.call(document.querySelectorAll('[data-abrir-creditos]'), function (btn) {
      btn.addEventListener('click', function () {
        clic();
        abrir(btn);
      });
    });
    var btnCerrar = document.getElementById('btn-cerrar-creditos');
    if (btnCerrar) {
      btnCerrar.addEventListener('click', function () {
        clic();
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

  app.creditos = {
    abrir: abrir,
    cerrar: cerrar
  };
})(window);
