(function (global) {
  'use strict';

  var app = (global.CircuitoApp = global.CircuitoApp || {});

  var rafId = null;
  var canvasActual = null;
  var ctxActual = null;
  var particulas = [];
  var tiempoInicio = 0;
  var DURACION_MS = 4600;

  var COLORES_RESPALDO = ['#5CFFB0', '#E8B04A', '#C77B3A', '#F2F7F4', '#82FFC2', '#FF5C7A'];
  var VARIABLES_COLOR = [
    '--color-menta',
    '--color-dorado',
    '--color-cobre',
    '--color-texto',
    '--acento',
    '--color-coral'
  ];

  /** Lee la paleta del tema activo (canvas no acepta var()). */
  function obtenerColores() {
    var estilos = global.getComputedStyle ? global.getComputedStyle(document.body) : null;
    return VARIABLES_COLOR.map(function (nombre, idx) {
      var valor = estilos ? estilos.getPropertyValue(nombre).trim() : '';
      return valor || COLORES_RESPALDO[idx];
    });
  }

  function prefiereMovimientoReducido() {
    return (
      typeof global.matchMedia === 'function' &&
      global.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function ajustarDimensiones(canvas) {
    var rect = canvas.getBoundingClientRect();
    var ancho = Math.max(300, Math.floor(rect.width || global.innerWidth));
    var alto = Math.max(240, Math.floor(rect.height || global.innerHeight));
    var dpr = Math.min(global.devicePixelRatio || 1, 2);

    canvas.width = ancho * dpr;
    canvas.height = alto * dpr;

    var ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    return { ancho: ancho, alto: alto, ctx: ctx };
  }

  function crearParticulas(ancho, alto) {
    var cantidad = 85;
    var lista = [];
    var COLORES = obtenerColores();
    for (var i = 0; i < cantidad; i++) {
      lista.push({
        x: Math.random() * ancho,
        y: -20 - Math.random() * (alto * 0.45),
        ancho: 6 + Math.random() * 7,
        alto: 4 + Math.random() * 5,
        vx: (Math.random() - 0.5) * 2.2,
        vy: 2.2 + Math.random() * 3.1,
        angulo: Math.random() * Math.PI * 2,
        vAngulo: (Math.random() - 0.5) * 0.14,
        oscilacion: Math.random() * Math.PI * 2,
        color: COLORES[i % COLORES.length],
        forma: i % 3 === 0 ? 'circulo' : 'rect'
      });
    }
    return lista;
  }

  function detener() {
    if (rafId !== null) {
      global.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (canvasActual && ctxActual) {
      ctxActual.clearRect(0, 0, canvasActual.width, canvasActual.height);
    }
    particulas = [];
    canvasActual = null;
    ctxActual = null;
  }

  function iniciar(canvas) {
    detener();
    if (!canvas || prefiereMovimientoReducido()) {
      return;
    }

    var info = ajustarDimensiones(canvas);
    if (!info.ctx) {
      return;
    }

    canvasActual = canvas;
    ctxActual = info.ctx;
    particulas = crearParticulas(info.ancho, info.alto);
    tiempoInicio = Date.now();

    function animar() {
      if (!canvasActual || !ctxActual) {
        return;
      }

      var transcurrido = Date.now() - tiempoInicio;
      var progreso = transcurrido / DURACION_MS;
      var opacidadGlobal = progreso > 0.72 ? Math.max(0, 1 - (progreso - 0.72) / 0.28) : 1;

      ctxActual.clearRect(0, 0, info.ancho, info.alto);
      ctxActual.save();
      ctxActual.globalAlpha = opacidadGlobal;

      for (var i = 0; i < particulas.length; i++) {
        var p = particulas[i];
        p.oscilacion += 0.06;
        p.x += p.vx + Math.sin(p.oscilacion) * 0.65;
        p.y += p.vy;
        p.angulo += p.vAngulo;

        if (p.y > info.alto + 24 && progreso < 0.65) {
          p.y = -15;
          p.x = Math.random() * info.ancho;
        }

        ctxActual.save();
        ctxActual.translate(p.x, p.y);
        ctxActual.rotate(p.angulo);
        ctxActual.fillStyle = p.color;

        if (p.forma === 'circulo') {
          ctxActual.beginPath();
          ctxActual.arc(0, 0, p.ancho * 0.42, 0, Math.PI * 2);
          ctxActual.fill();
        } else {
          ctxActual.fillRect(-p.ancho / 2, -p.alto / 2, p.ancho, p.alto);
        }
        ctxActual.restore();
      }

      ctxActual.restore();

      if (transcurrido < DURACION_MS) {
        rafId = global.requestAnimationFrame(animar);
      } else {
        detener();
      }
    }

    rafId = global.requestAnimationFrame(animar);
  }

  app.confeti = {
    iniciar: iniciar,
    detener: detener
  };
})(window);
