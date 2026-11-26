(function (global) {
  'use strict';

  var app = (global.CircuitoApp = global.CircuitoApp || {});

  /*
   * Audio 100% generado con WebAudio (sin archivos ni licencias).
   * Cadena: efectos -> ganancia Efectos ─┐
   *         música  -> pasa-bajos -> ganancia Música ─┴-> ganancia General -> salida
   * El sonido arranca apagado; se activa solo con un gesto del usuario.
   * Solo se guardan los volúmenes (localStorage dentro de try/catch).
   */

  var CLAVE_VOLUMEN = 'circuito-volumen';
  var ctx = null;
  var nodos = null;
  var activo = false;
  var oyentes = [];
  var volumenes = leerVolumenes();

  var musica = {
    sonando: false,
    timer: null,
    indice: 0
  };

  function leerVolumenes() {
    var base = { general: 0.8, musica: 0.45, efectos: 0.8 };
    try {
      var guardado = JSON.parse(global.localStorage.getItem(CLAVE_VOLUMEN) || 'null');
      if (guardado && typeof guardado === 'object') {
        ['general', 'musica', 'efectos'].forEach(function (k) {
          var v = Number(guardado[k]);
          if (!isNaN(v) && v >= 0 && v <= 1) {
            base[k] = v;
          }
        });
      }
    } catch (e) {
      // Sin almacenamiento: valores por defecto
    }
    return base;
  }

  function guardarVolumenes() {
    try {
      global.localStorage.setItem(CLAVE_VOLUMEN, JSON.stringify(volumenes));
    } catch (e) {
      // Sin almacenamiento disponible
    }
  }

  function avisar() {
    oyentes.forEach(function (fn) {
      try {
        fn(activo, Object.assign({}, volumenes));
      } catch (e) {}
    });
  }

  function obtenerContexto() {
    if (!activo) {
      return null;
    }
    var AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }
    if (!ctx) {
      try {
        ctx = new AudioCtx();
      } catch (e) {
        return null;
      }
      var general = ctx.createGain();
      var efectos = ctx.createGain();
      var musicaGain = ctx.createGain();
      var filtro = ctx.createBiquadFilter();
      filtro.type = 'lowpass';
      filtro.frequency.value = 900;
      filtro.Q.value = 0.4;
      efectos.connect(general);
      filtro.connect(musicaGain);
      musicaGain.connect(general);
      general.connect(ctx.destination);
      nodos = { general: general, efectos: efectos, musica: musicaGain, filtro: filtro };
      aplicarVolumenes(true);
    }
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function' && !document.hidden) {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function aplicarVolumenes(inmediato) {
    if (!ctx || !nodos) {
      return;
    }
    var t = ctx.currentTime;
    var rampa = inmediato ? 0.01 : 0.12;
    nodos.general.gain.setTargetAtTime(volumenes.general, t, rampa);
    nodos.efectos.gain.setTargetAtTime(volumenes.efectos, t, rampa);
    // La música va siempre baja: el slider escala sobre un techo suave
    nodos.musica.gain.setTargetAtTime(volumenes.musica * 0.5, t, rampa);
  }

  /** Tono corto con envolvente sin chasquidos, hacia el bus de efectos. */
  function tocarNota(audioCtx, opciones) {
    var inicio = audioCtx.currentTime + (opciones.retardo || 0);
    var duracion = opciones.duracion || 0.12;
    var gananciaMax = opciones.volumen || 0.08;

    var osc = audioCtx.createOscillator();
    var gain = audioCtx.createGain();

    osc.type = opciones.onda || 'sine';
    osc.frequency.setValueAtTime(opciones.frecuencia, inicio);
    if (opciones.frecuenciaFin) {
      osc.frequency.exponentialRampToValueAtTime(opciones.frecuenciaFin, inicio + duracion);
    }

    gain.gain.setValueAtTime(0.0001, inicio);
    gain.gain.linearRampToValueAtTime(gananciaMax, inicio + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, inicio + duracion);

    osc.connect(gain);
    gain.connect(nodos.efectos);

    osc.start(inicio);
    osc.stop(inicio + duracion + 0.02);
  }

  var efectos = {
    encendido: function (c) {
      tocarNota(c, { frecuencia: 330, duracion: 0.12, onda: 'triangle', volumen: 0.07 });
      tocarNota(c, { frecuencia: 440, duracion: 0.12, retardo: 0.08, onda: 'triangle', volumen: 0.07 });
      tocarNota(c, { frecuencia: 659.25, duracion: 0.22, retardo: 0.16, volumen: 0.08 });
    },
    clic: function (c) {
      tocarNota(c, { frecuencia: 580, frecuenciaFin: 420, duracion: 0.055, volumen: 0.045 });
    },
    acierto: function (c) {
      tocarNota(c, { frecuencia: 523.25, duracion: 0.11, volumen: 0.07 });
      tocarNota(c, { frecuencia: 659.25, duracion: 0.11, retardo: 0.09, volumen: 0.075 });
      tocarNota(c, { frecuencia: 783.99, duracion: 0.2, retardo: 0.18, volumen: 0.08 });
    },
    error: function (c) {
      tocarNota(c, { frecuencia: 260, frecuenciaFin: 210, duracion: 0.14, onda: 'triangle', volumen: 0.065 });
      tocarNota(c, { frecuencia: 196, frecuenciaFin: 165, duracion: 0.18, retardo: 0.12, onda: 'triangle', volumen: 0.06 });
    },
    pista: function (c) {
      tocarNota(c, { frecuencia: 698.46, duracion: 0.09, volumen: 0.06 });
      tocarNota(c, { frecuencia: 880, duracion: 0.15, retardo: 0.07, volumen: 0.06 });
    },
    victoria: function (c) {
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i, arr) {
        tocarNota(c, { frecuencia: f, duracion: i === arr.length - 1 ? 0.34 : 0.13, retardo: i * 0.1, onda: 'triangle', volumen: 0.075 });
      });
    },
    // Nuevos: abrir caja, desbloquear insignia, soltar ítem en su zona
    caja: function (c) {
      tocarNota(c, { frecuencia: 220, frecuenciaFin: 880, duracion: 0.35, onda: 'triangle', volumen: 0.06 });
      [784, 988, 1175].forEach(function (f, i) {
        tocarNota(c, { frecuencia: f, duracion: 0.18, retardo: 0.3 + i * 0.06, volumen: 0.05 });
      });
    },
    insignia: function (c) {
      [1046.5, 1318.5, 1568, 2093].forEach(function (f, i) {
        tocarNota(c, { frecuencia: f, duracion: 0.5 - i * 0.06, retardo: i * 0.07, volumen: 0.045 });
      });
    },
    soltar: function (c) {
      tocarNota(c, { frecuencia: 360, frecuenciaFin: 520, duracion: 0.09, volumen: 0.07 });
      tocarNota(c, { frecuencia: 780, duracion: 0.06, retardo: 0.06, volumen: 0.035 });
    }
  };

  function reproducir(tipo) {
    if (!activo || !efectos[tipo]) {
      return;
    }
    var audioCtx = obtenerContexto();
    if (!audioCtx || !nodos) {
      return;
    }
    try {
      efectos[tipo](audioCtx);
    } catch (e) {
      // Ignora fallos de reproducción en navegadores restringidos
    }
  }

  /* --------------------------------------------------------------------
     Música generativa: pad suave sobre pentatónica mayor de Do,
     un acorde cada ~7 s con ataque y caída lentos + una nota suelta ocasional.
     -------------------------------------------------------------------- */

  var ACORDES = [
    [130.81, 196.0, 329.63], // Do - Sol - Mi
    [110.0, 164.81, 261.63], // La - Mi - Do
    [146.83, 220.0, 293.66], // Re - La - Re
    [98.0, 146.83, 220.0], // Sol - Re - La
    [130.81, 220.0, 293.66] // Do - La - Re
  ];
  var CAMPANITAS = [523.25, 587.33, 659.25, 783.99, 880.0];
  var DURACION_ACORDE = 7;

  function tocarAcorde(audioCtx, frecuencias) {
    var t = audioCtx.currentTime + 0.05;
    frecuencias.forEach(function (f, i) {
      [0, 3].forEach(function (desafino) {
        var osc = audioCtx.createOscillator();
        var g = audioCtx.createGain();
        osc.type = i === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        osc.detune.value = desafino;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.05, t + 2.4);
        g.gain.setValueAtTime(0.05, t + DURACION_ACORDE - 2);
        g.gain.linearRampToValueAtTime(0.0001, t + DURACION_ACORDE + 2.5);
        osc.connect(g);
        g.connect(nodos.filtro);
        osc.start(t);
        osc.stop(t + DURACION_ACORDE + 2.6);
      });
    });
    if (Math.random() < 0.55) {
      var nota = CAMPANITAS[Math.floor(Math.random() * CAMPANITAS.length)];
      var tn = t + 2 + Math.random() * 3;
      var o = audioCtx.createOscillator();
      var gn = audioCtx.createGain();
      o.type = 'sine';
      o.frequency.value = nota;
      gn.gain.setValueAtTime(0.0001, tn);
      gn.gain.linearRampToValueAtTime(0.03, tn + 0.08);
      gn.gain.exponentialRampToValueAtTime(0.0001, tn + 2.8);
      o.connect(gn);
      gn.connect(nodos.filtro);
      o.start(tn);
      o.stop(tn + 3);
    }
  }

  function cicloMusica() {
    if (!musica.sonando) {
      return;
    }
    var audioCtx = obtenerContexto();
    if (audioCtx && nodos && !document.hidden) {
      tocarAcorde(audioCtx, ACORDES[musica.indice % ACORDES.length]);
      musica.indice += 1;
    }
    musica.timer = global.setTimeout(cicloMusica, DURACION_ACORDE * 1000);
  }

  function iniciarMusica() {
    if (!activo || musica.sonando) {
      return;
    }
    musica.sonando = true;
    cicloMusica();
  }

  function detenerMusica() {
    musica.sonando = false;
    if (musica.timer) {
      global.clearTimeout(musica.timer);
      musica.timer = null;
    }
  }

  /* -------------------------------------------------------------------- */

  function establecerActivo(valor) {
    activo = Boolean(valor);
    if (activo) {
      obtenerContexto();
      reproducir('clic');
      iniciarMusica();
    } else {
      detenerMusica();
      if (ctx && ctx.state === 'running' && typeof ctx.suspend === 'function') {
        ctx.suspend().catch(function () {});
      }
    }
    avisar();
    return activo;
  }

  function alternar() {
    return establecerActivo(!activo);
  }

  /**
   * @param {'general'|'musica'|'efectos'} canal
   * @param {number} valor 0..1
   */
  function establecerVolumen(canal, valor) {
    if (!Object.prototype.hasOwnProperty.call(volumenes, canal)) {
      return;
    }
    volumenes[canal] = Math.max(0, Math.min(1, Number(valor) || 0));
    aplicarVolumenes(false);
    guardarVolumenes();
    avisar();
  }

  // Pausa al ocultar la pestaña y retoma al volver
  document.addEventListener('visibilitychange', function () {
    if (!ctx) {
      return;
    }
    if (document.hidden) {
      if (ctx.state === 'running') {
        ctx.suspend().catch(function () {});
      }
    } else if (activo && ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
  });

  app.audio = {
    estaActivo: function () {
      return activo;
    },
    establecerActivo: establecerActivo,
    alternar: alternar,
    reproducir: reproducir,
    establecerVolumen: establecerVolumen,
    obtenerVolumenes: function () {
      return Object.assign({}, volumenes);
    },
    musicaSonando: function () {
      return musica.sonando;
    },
    alCambiar: function (fn) {
      if (typeof fn === 'function') {
        oyentes.push(fn);
      }
    }
  };
})(window);
