(function (global) {
  'use strict';

  var app = (global.CircuitoApp = global.CircuitoApp || {});

  var PUNTOS_PRIMER_INTENTO = 100;
  var PUNTOS_SEGUNDO_INTENTO = 50;
  // Pista en 2 niveles: 5 pts por nivel usado (máximo 10, como antes)
  var PENALIZACION_POR_NIVEL_PISTA = 5;
  var MAX_NIVEL_PISTA = 2;
  var MAX_INTENTOS = 2;

  /**
   * Baraja una copia de un arreglo usando Fisher-Yates sin mutar el original.
   * @param {Array} arreglo
   * @returns {Array}
   */
  function barajar(arreglo) {
    var copia = arreglo.slice();
    for (var i = copia.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = copia[i];
      copia[i] = copia[j];
      copia[j] = temp;
    }
    return copia;
  }

  /**
   * Verifica si un arreglo de pasos ya está en orden ascendente según ordenCorrecto.
   * @param {Array} pasos
   * @returns {boolean}
   */
  function estaEnOrdenCorrecto(pasos) {
    if (pasos.length <= 1) {
      return false;
    }
    for (var i = 0; i < pasos.length; i++) {
      if (pasos[i].ordenCorrecto !== i + 1) {
        return false;
      }
    }
    return true;
  }

  /**
   * Genera una copia preparada y barajada de un desafío para la ejecución actual.
   * @param {Object} desafio
   * @returns {Object}
   */
  function prepararDesafio(desafio) {
    var clon = Object.assign({}, desafio);

    if (desafio.tipo === 'opcion' && Array.isArray(desafio.opciones)) {
      clon.opciones = barajar(desafio.opciones);
    } else if (desafio.tipo === 'vf_justificar' && Array.isArray(desafio.justificaciones)) {
      clon.justificaciones = barajar(desafio.justificaciones);
    } else if (desafio.tipo === 'clasificar' && Array.isArray(desafio.elementos)) {
      clon.elementos = barajar(desafio.elementos);
    } else if (desafio.tipo === 'ordenar' && Array.isArray(desafio.pasos)) {
      var pasosBarajados = barajar(desafio.pasos);
      var intentos = 0;
      while (estaEnOrdenCorrecto(pasosBarajados) && intentos < 10) {
        pasosBarajados = barajar(desafio.pasos);
        intentos++;
      }
      if (estaEnOrdenCorrecto(pasosBarajados) && pasosBarajados.length >= 2) {
        var primero = pasosBarajados[0];
        pasosBarajados[0] = pasosBarajados[1];
        pasosBarajados[1] = primero;
      }
      clon.pasos = pasosBarajados;
    } else if (desafio.tipo === 'conectar' && Array.isArray(desafio.pares)) {
      var izquierda = barajar(
        desafio.pares.map(function (par) {
          return {
            id: par.id,
            texto: par.izquierda,
            icono: par.iconoIzquierda || null,
            imagen: par.imagenIzquierda || null,
            alt: par.altIzquierda || null
          };
        })
      );
      var derecha = barajar(
        desafio.pares.map(function (par) {
          return { id: par.id, texto: par.derecha, corto: par.derechaCorto || null };
        })
      );

      if (derecha.length > 1) {
        var identico = izquierda.every(function (item, idx) {
          return item.id === derecha[idx].id;
        });
        if (identico) {
          var tmp = derecha[0];
          derecha[0] = derecha[1];
          derecha[1] = tmp;
        }
      }

      clon.izquierdaItems = izquierda;
      clon.derechaItems = derecha;
    }

    return clon;
  }

  var state = {
    datos: null,
    desafiosPorNivel: { 1: [], 2: [] },
    preparados: {},
    vistaActual: 'inicio',
    nivelActual: 1,
    indiceEnNivel: 0,
    puntajeTotal: 0,
    puntajeNivel: { 1: 0, 2: 0 },
    resultados: [],
    insignias: {
      tecnico: false,
      diagnosticador: false,
      overclock: false
    },
    desafioRuntime: {
      intentosRestantes: MAX_INTENTOS,
      pistaUsada: false,
      pistaNivel: 0,
      resuelto: false,
      acertado: false
    }
  };

  function asegurarDatos() {
    if (state.datos) {
      return state.datos;
    }
    var fuente = global.JUEGO_DATA;
    if (!fuente || !Array.isArray(fuente.desafios)) {
      throw new Error('No se encontró window.JUEGO_DATA con la lista de desafíos.');
    }
    state.datos = fuente;

    var todos = fuente.desafios.slice().sort(function (a, b) {
      return a.orden - b.orden;
    });

    state.desafiosPorNivel = {
      1: todos.filter(function (d) {
        return d.nivel === 1;
      }),
      2: todos.filter(function (d) {
        return d.nivel === 2;
      })
    };

    return state.datos;
  }

  function inicializarResultados() {
    var fuente = asegurarDatos();
    var todos = fuente.desafios.slice().sort(function (a, b) {
      return a.orden - b.orden;
    });

    state.resultados = todos.map(function (d, idx) {
      return {
        indiceGlobal: idx,
        id: d.id,
        nivel: d.nivel,
        orden: d.orden,
        estado: 'pendiente',
        intentosUsados: 0,
        pistaUsada: false,
        pistaNivel: 0,
        puntos: 0
      };
    });

    state.preparados = {};
    todos.forEach(function (d) {
      state.preparados[d.id] = prepararDesafio(d);
    });
  }

  function reiniciarRuntimeDesafio() {
    state.desafioRuntime = {
      intentosRestantes: MAX_INTENTOS,
      pistaUsada: false,
      pistaNivel: 0,
      resuelto: false,
      acertado: false
    };
  }

  function iniciarJuego() {
    asegurarDatos();
    state.vistaActual = 'juego';
    state.nivelActual = 1;
    state.indiceEnNivel = 0;
    state.puntajeTotal = 0;
    state.puntajeNivel = { 1: 0, 2: 0 };
    state.insignias = {
      tecnico: false,
      diagnosticador: false,
      overclock: false
    };
    inicializarResultados();
    reiniciarRuntimeDesafio();
  }

  function obtenerDesafioBaseActual() {
    asegurarDatos();
    var lista = state.desafiosPorNivel[state.nivelActual] || [];
    return lista[state.indiceEnNivel] || null;
  }

  function obtenerDesafioActual() {
    var base = obtenerDesafioBaseActual();
    if (!base) {
      return null;
    }
    return state.preparados[base.id] || base;
  }

  function buscarResultadoPorId(id) {
    for (var i = 0; i < state.resultados.length; i++) {
      if (state.resultados[i].id === id) {
        return state.resultados[i];
      }
    }
    return null;
  }

  /**
   * Usa el siguiente nivel de pista del desafío actual.
   * @returns {number} nivel recién usado (1 o 2), o 0 si no hay más pistas
   */
  function usarPista() {
    if (state.desafioRuntime.resuelto) {
      return 0;
    }
    var actual = obtenerDesafioBaseActual();
    var maximo = actual && actual.pista2 ? MAX_NIVEL_PISTA : 1;
    if (!actual || !actual.pista || state.desafioRuntime.pistaNivel >= maximo) {
      return 0;
    }
    state.desafioRuntime.pistaNivel += 1;
    state.desafioRuntime.pistaUsada = true;
    var res = buscarResultadoPorId(actual.id);
    if (res) {
      res.pistaUsada = true;
      res.pistaNivel = state.desafioRuntime.pistaNivel;
    }
    return state.desafioRuntime.pistaNivel;
  }

  /**
   * Registra un intento del desafío actual y calcula puntaje si corresponde.
   * @param {boolean} esCorrecto
   * @returns {Object} Resultado del intento
   */
  function registrarIntento(esCorrecto) {
    if (state.desafioRuntime.resuelto) {
      return {
        resuelto: true,
        acierto: state.desafioRuntime.acertado,
        intentosRestantes: state.desafioRuntime.intentosRestantes,
        puntosGanados: 0
      };
    }

    var desafio = obtenerDesafioBaseActual();
    var resultado = desafio ? buscarResultadoPorId(desafio.id) : null;
    var numeroIntento = MAX_INTENTOS - state.desafioRuntime.intentosRestantes + 1;

    state.desafioRuntime.intentosRestantes = Math.max(0, state.desafioRuntime.intentosRestantes - 1);
    if (resultado) {
      resultado.intentosUsados = numeroIntento;
    }

    if (esCorrecto) {
      var basePuntos = numeroIntento === 1 ? PUNTOS_PRIMER_INTENTO : PUNTOS_SEGUNDO_INTENTO;
      var descuento = state.desafioRuntime.pistaNivel * PENALIZACION_POR_NIVEL_PISTA;
      var puntosGanados = Math.max(0, basePuntos - descuento);

      state.desafioRuntime.resuelto = true;
      state.desafioRuntime.acertado = true;

      state.puntajeTotal = Math.min(800, state.puntajeTotal + puntosGanados);
      state.puntajeNivel[state.nivelActual] += puntosGanados;

      if (resultado) {
        resultado.estado = 'acierto';
        resultado.puntos = puntosGanados;
      }

      return {
        resuelto: true,
        acierto: true,
        intentosRestantes: state.desafioRuntime.intentosRestantes,
        numeroIntento: numeroIntento,
        puntosGanados: puntosGanados
      };
    }

    if (state.desafioRuntime.intentosRestantes === 0) {
      state.desafioRuntime.resuelto = true;
      state.desafioRuntime.acertado = false;

      if (resultado) {
        resultado.estado = 'fallo';
        resultado.puntos = 0;
      }

      return {
        resuelto: true,
        acierto: false,
        intentosRestantes: 0,
        numeroIntento: numeroIntento,
        puntosGanados: 0
      };
    }

    return {
      resuelto: false,
      acierto: false,
      intentosRestantes: state.desafioRuntime.intentosRestantes,
      numeroIntento: numeroIntento,
      puntosGanados: 0
    };
  }

  function obtenerResumenNivel(nivel) {
    var fuente = asegurarDatos();
    var minimo = (fuente.meta && fuente.meta.minimoAprobacionNivel) || 3;
    var items = state.resultados.filter(function (r) {
      return r.nivel === nivel;
    });
    var aciertos = items.filter(function (r) {
      return r.estado === 'acierto';
    }).length;

    return {
      nivel: nivel,
      total: items.length,
      aciertos: aciertos,
      fallos: items.length - aciertos,
      minimo: minimo,
      aprobado: aciertos >= minimo,
      puntosNivel: state.puntajeNivel[nivel] || 0
    };
  }

  /**
   * Avanza al siguiente desafío o determina la transición de nivel / cierre.
   * @returns {Object} Próxima acción ('desafio' | 'transicion' | 'cierre')
   */
  function avanzarPaso() {
    var listaNivel = state.desafiosPorNivel[state.nivelActual] || [];

    if (state.indiceEnNivel + 1 < listaNivel.length) {
      state.indiceEnNivel += 1;
      reiniciarRuntimeDesafio();
      return { tipo: 'desafio' };
    }

    var resumen = obtenerResumenNivel(state.nivelActual);

    if (state.nivelActual === 1) {
      if (resumen.aprobado) {
        state.insignias.tecnico = true;
        state.vistaActual = 'transicion';
        return {
          tipo: 'transicion',
          aprobado: true,
          nivelCompletado: 1,
          resumen: resumen
        };
      }
      state.vistaActual = 'transicion';
      return {
        tipo: 'transicion',
        aprobado: false,
        nivelCompletado: 1,
        resumen: resumen
      };
    }

    // Nivel 2 finalizado
    if (resumen.aprobado) {
      state.insignias.diagnosticador = true;
      if (state.puntajeTotal >= 700) {
        state.insignias.overclock = true;
      }
      state.vistaActual = 'cierre';
      return {
        tipo: 'cierre',
        resumen: resumen
      };
    }

    state.vistaActual = 'transicion';
    return {
      tipo: 'transicion',
      aprobado: false,
      nivelCompletado: 2,
      resumen: resumen
    };
  }

  function avanzarANivel(nivel) {
    state.nivelActual = nivel;
    state.indiceEnNivel = 0;
    state.vistaActual = 'juego';
    reiniciarRuntimeDesafio();
  }

  /**
   * Reinicia solo los 4 desafíos del nivel indicado, restando su puntaje y re-barajando opciones.
   * @param {number} nivel
   */
  function reintentarNivel(nivel) {
    asegurarDatos();
    var puntosARestar = state.puntajeNivel[nivel] || 0;
    state.puntajeTotal = Math.max(0, state.puntajeTotal - puntosARestar);
    state.puntajeNivel[nivel] = 0;

    if (nivel === 1) {
      state.insignias.tecnico = false;
    } else if (nivel === 2) {
      state.insignias.diagnosticador = false;
      state.insignias.overclock = false;
    }

    state.resultados.forEach(function (res) {
      if (res.nivel === nivel) {
        res.estado = 'pendiente';
        res.intentosUsados = 0;
        res.pistaUsada = false;
        res.pistaNivel = 0;
        res.puntos = 0;
      }
    });

    var desafiosNivel = state.desafiosPorNivel[nivel] || [];
    desafiosNivel.forEach(function (d) {
      state.preparados[d.id] = prepararDesafio(d);
    });

    state.nivelActual = nivel;
    state.indiceEnNivel = 0;
    state.vistaActual = 'juego';
    reiniciarRuntimeDesafio();
  }

  function establecerVista(vista) {
    state.vistaActual = vista;
  }

  function obtenerInfoNivel(nivelId) {
    var fuente = asegurarDatos();
    var niveles = fuente.niveles || [];
    for (var i = 0; i < niveles.length; i++) {
      if (niveles[i].id === nivelId) {
        return niveles[i];
      }
    }
    return null;
  }

  function obtenerSnapshot() {
    asegurarDatos();
    var actual = obtenerDesafioBaseActual();
    var totalDesafios = state.resultados.length || 8;
    var aciertosTotales = state.resultados.filter(function (r) {
      return r.estado === 'acierto';
    }).length;
    var resueltosTotales = state.resultados.filter(function (r) {
      return r.estado !== 'pendiente';
    }).length;
    var energiaPorcentaje = Math.round((aciertosTotales / totalDesafios) * 100);

    var indiceGlobalActual = -1;
    if (actual && state.vistaActual === 'juego') {
      for (var i = 0; i < state.resultados.length; i++) {
        if (state.resultados[i].id === actual.id) {
          indiceGlobalActual = i;
          break;
        }
      }
    }

    return {
      vistaActual: state.vistaActual,
      nivelActual: state.nivelActual,
      indiceEnNivel: state.indiceEnNivel,
      indiceGlobalActual: indiceGlobalActual,
      puntajeTotal: state.puntajeTotal,
      puntajeMaximo: (state.datos.meta && state.datos.meta.puntajeMaximo) || 800,
      energiaPorcentaje: energiaPorcentaje,
      aciertosTotales: aciertosTotales,
      resueltosTotales: resueltosTotales,
      totalDesafios: totalDesafios,
      resultados: state.resultados.slice(),
      runtime: Object.assign({}, state.desafioRuntime),
      insignias: Object.assign({}, state.insignias)
    };
  }

  function obtenerDatosCierre() {
    var fuente = asegurarDatos();
    var catalogoInsignias = fuente.insignias || [];
    var insigniasEvaluadas = catalogoInsignias.map(function (ins) {
      return {
        id: ins.id,
        nombre: ins.nombre,
        descripcion: ins.descripcion,
        desbloqueada: Boolean(state.insignias[ins.id])
      };
    });

    return {
      puntajeTotal: state.puntajeTotal,
      puntajeMaximo: (fuente.meta && fuente.meta.puntajeMaximo) || 800,
      insignias: insigniasEvaluadas,
      aprendizajesClave: (fuente.aprendizajesClave || []).slice()
    };
  }

  app.estado = {
    barajar: barajar,
    obtenerDatosMeta: function () {
      return asegurarDatos().meta || {};
    },
    obtenerComoJugar: function () {
      return asegurarDatos().comoJugar || [];
    },
    obtenerInfoNivel: obtenerInfoNivel,
    iniciarJuego: iniciarJuego,
    obtenerDesafioActual: obtenerDesafioActual,
    usarPista: usarPista,
    registrarIntento: registrarIntento,
    obtenerResumenNivel: obtenerResumenNivel,
    avanzarPaso: avanzarPaso,
    avanzarANivel: avanzarANivel,
    reintentarNivel: reintentarNivel,
    establecerVista: establecerVista,
    obtenerSnapshot: obtenerSnapshot,
    obtenerDatosCierre: obtenerDatosCierre
  };
})(window);
