(function (global) {
  'use strict';

  var app = (global.CircuitoApp = global.CircuitoApp || {});

  var CLAVE = 'circuito-tema';
  var TEMAS = [
    { id: 'oscuro', nombre: 'Oscuro' },
    { id: 'claro', nombre: 'Claro' },
    { id: 'neon', nombre: 'Neón' },
    { id: 'terminal', nombre: 'Terminal' },
    { id: 'contraste', nombre: 'Contraste' }
  ];

  function esValido(id) {
    return TEMAS.some(function (t) {
      return t.id === id;
    });
  }

  function leerGuardado() {
    try {
      var valor = global.localStorage.getItem(CLAVE);
      return esValido(valor) ? valor : null;
    } catch (e) {
      return null;
    }
  }

  function guardar(id) {
    try {
      global.localStorage.setItem(CLAVE, id);
    } catch (e) {
      // Sin almacenamiento disponible: el tema vale solo para esta sesión
    }
  }

  /** Tema inicial: el guardado o, en la primera visita, el del sistema. */
  function temaInicial() {
    var guardado = leerGuardado();
    if (guardado) {
      return guardado;
    }
    var prefiereClaro =
      global.matchMedia && global.matchMedia('(prefers-color-scheme: light)').matches;
    return prefiereClaro ? 'claro' : 'oscuro';
  }

  function actual() {
    var id = document.documentElement.getAttribute('data-tema');
    return esValido(id) ? id : 'oscuro';
  }

  function sincronizarSelector() {
    var id = actual();
    var botones = document.querySelectorAll('.tema-swatch');
    Array.prototype.forEach.call(botones, function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-tema') === id ? 'true' : 'false');
    });
  }

  function aplicar(id, persistir) {
    if (!esValido(id)) {
      return;
    }
    document.documentElement.setAttribute('data-tema', id);
    if (persistir) {
      guardar(id);
    }
    sincronizarSelector();
  }

  /**
   * Crea los botones-miniatura de tema dentro del contenedor indicado.
   * @param {HTMLElement} contenedor
   * @param {HTMLElement} [anuncio] región aria-live para anunciar el cambio
   */
  function montarSelector(contenedor, anuncio) {
    if (!contenedor) {
      return;
    }
    contenedor.innerHTML = '';
    TEMAS.forEach(function (tema) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tema-swatch';
      btn.setAttribute('data-tema', tema.id);
      btn.setAttribute('aria-pressed', 'false');

      var muestra = document.createElement('span');
      muestra.className = 'tema-swatch-muestra';
      muestra.setAttribute('data-muestra', tema.id);
      muestra.setAttribute('aria-hidden', 'true');
      muestra.appendChild(document.createElement('span'));

      var check = document.createElement('span');
      check.className = 'tema-swatch-check';
      check.setAttribute('aria-hidden', 'true');
      check.textContent = '✓';

      var nombre = document.createElement('span');
      nombre.className = 'tema-swatch-nombre';
      nombre.textContent = tema.nombre;

      btn.appendChild(muestra);
      btn.appendChild(check);
      btn.appendChild(nombre);

      btn.addEventListener('click', function () {
        aplicar(tema.id, true);
        if (app.audio) {
          app.audio.reproducir('clic');
        }
        if (anuncio) {
          anuncio.textContent = 'Tema ' + tema.nombre + ' activado';
        }
      });
      contenedor.appendChild(btn);
    });
    sincronizarSelector();
  }

  // Asegura un tema válido aunque el script en línea del <head> no haya corrido
  if (!esValido(document.documentElement.getAttribute('data-tema'))) {
    aplicar(temaInicial(), false);
  }

  app.temas = {
    lista: TEMAS.slice(),
    actual: actual,
    aplicar: aplicar,
    montarSelector: montarSelector
  };
})(window);
