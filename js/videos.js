(function (global) {
  'use strict';

  var app = (global.CircuitoApp = global.CircuitoApp || {});

  var abierto = false;
  var focoPrevio = null;
  var videoActual = null;
  /* Si la música del juego sonaba al poner un video, se pausa y se retoma al cerrar */
  var sonidoPausado = false;

  function obtenerModal() {
    return document.getElementById('modal-videos');
  }

  function focables(modal) {
    return Array.prototype.slice
      .call(modal.querySelectorAll('button:not([disabled]), a[href], iframe, [tabindex]:not([tabindex="-1"])'))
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

  function crearElemento(tag, clase, texto) {
    var el = document.createElement(tag);
    if (clase) {
      el.className = clase;
    }
    if (texto) {
      el.textContent = texto;
    }
    return el;
  }

  function construirLista() {
    var contenedor = document.getElementById('videos-lista');
    var grupos = global.JUEGO_VIDEOS || [];
    if (!contenedor || contenedor.childElementCount) {
      return;
    }
    grupos.forEach(function (grupo, g) {
      var seccion = crearElemento('section', 'videos-zona');
      var idTitulo = 'videos-zona-' + g;
      seccion.setAttribute('aria-labelledby', idTitulo);
      var h3 = crearElemento('h3', 'videos-zona-titulo', grupo.zona);
      h3.id = idTitulo;
      seccion.appendChild(h3);

      var ul = crearElemento('ul', 'videos-zona-lista');
      grupo.videos.forEach(function (video) {
        var li = document.createElement('li');
        var btn = crearElemento('button', 'video-opcion');
        btn.type = 'button';
        btn.setAttribute('aria-pressed', 'false');
        btn.setAttribute('data-video', video.id);
        btn.setAttribute(
          'aria-label',
          'Ver «' + video.titulo + '», ' + video.duracion + ' minutos. ' + video.desafios + '.'
        );

        var cabeza = crearElemento('span', 'video-opcion-cabeza');
        cabeza.appendChild(crearElemento('span', 'video-opcion-desafios', video.desafios));
        cabeza.appendChild(crearElemento('span', 'video-opcion-play', '▶ ' + video.duracion));
        btn.appendChild(cabeza);
        btn.appendChild(crearElemento('span', 'video-opcion-titulo', video.titulo));
        btn.appendChild(crearElemento('span', 'video-opcion-resumen', video.resumen));
        btn.appendChild(crearElemento('span', 'video-opcion-canal', 'Canal: ' + video.canal));

        btn.addEventListener('click', function () {
          cargarVideo(video);
        });
        li.appendChild(btn);
        ul.appendChild(li);
      });
      seccion.appendChild(ul);
      contenedor.appendChild(seccion);
    });
  }

  function pausarSonidoDelJuego() {
    if (app.audio && app.audio.estaActivo()) {
      sonidoPausado = true;
      app.audio.establecerActivo(false);
    }
  }

  function retomarSonidoDelJuego() {
    if (sonidoPausado && app.audio) {
      app.audio.establecerActivo(true);
    }
    sonidoPausado = false;
  }

  function cargarVideo(video) {
    var reproductor = document.getElementById('videos-reproductor');
    if (!reproductor) {
      return;
    }
    videoActual = video;
    pausarSonidoDelJuego();

    reproductor.innerHTML = '';
    var iframe = document.createElement('iframe');
    iframe.src =
      'https://www.youtube-nocookie.com/embed/' +
      encodeURIComponent(video.id) +
      '?autoplay=1&rel=0&modestbranding=1&hl=es';
    iframe.title = video.titulo + ' (video de YouTube, canal ' + video.canal + ')';
    iframe.setAttribute(
      'allow',
      'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
    );
    iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    iframe.setAttribute('allowfullscreen', '');
    reproductor.appendChild(iframe);

    var actual = document.getElementById('videos-actual');
    var titulo = document.getElementById('videos-actual-titulo');
    var enlace = document.getElementById('videos-actual-enlace');
    if (actual && titulo && enlace) {
      titulo.textContent = video.titulo + ' · ' + video.canal;
      enlace.href = 'https://www.youtube.com/watch?v=' + encodeURIComponent(video.id);
      actual.hidden = false;
    }

    Array.prototype.forEach.call(document.querySelectorAll('.video-opcion'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-video') === video.id ? 'true' : 'false');
    });

    var bloque = reproductor.parentElement;
    if (bloque && typeof bloque.scrollIntoView === 'function') {
      bloque.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  function vaciarReproductor() {
    var reproductor = document.getElementById('videos-reproductor');
    if (reproductor) {
      reproductor.innerHTML = '';
      reproductor.appendChild(
        crearElemento('p', 'videos-reproductor-vacio', 'Elegí un video de la lista para verlo acá.')
      );
    }
    var actual = document.getElementById('videos-actual');
    if (actual) {
      actual.hidden = true;
    }
    Array.prototype.forEach.call(document.querySelectorAll('.video-opcion'), function (b) {
      b.setAttribute('aria-pressed', 'false');
    });
    videoActual = null;
  }

  function abrir(origen) {
    var modal = obtenerModal();
    if (!modal || abierto) {
      return;
    }
    construirLista();
    focoPrevio = origen || document.activeElement;
    abierto = true;
    modal.hidden = false;
    document.addEventListener('keydown', manejarTeclado);
    var primero = modal.querySelector('.video-opcion');
    if (primero) {
      primero.focus({ preventScroll: true });
    }
  }

  function cerrar() {
    var modal = obtenerModal();
    if (!modal || !abierto) {
      return;
    }
    abierto = false;
    /* Quitar el iframe detiene la reproducción */
    vaciarReproductor();
    retomarSonidoDelJuego();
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
    Array.prototype.forEach.call(document.querySelectorAll('[data-abrir-videos]'), function (btn) {
      btn.addEventListener('click', function () {
        clic();
        abrir(btn);
      });
    });
    var btnCerrar = document.getElementById('btn-cerrar-videos');
    if (btnCerrar) {
      btnCerrar.addEventListener('click', function () {
        cerrar();
        clic();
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

  app.videos = {
    abrir: abrir,
    cerrar: cerrar,
    videoActual: function () {
      return videoActual;
    }
  };
})(window);
