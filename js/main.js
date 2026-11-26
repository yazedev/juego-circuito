(function (global) {
  'use strict';

  var app = (global.CircuitoApp = global.CircuitoApp || {});

  var instanciaDesafioActual = null;
  var accionTransicionPendiente = null;
  var encendidoTimerId = null;
  var countUpRafId = null;
  var ceremoniaTimers = [];
  var powerOnTimerId = null;

  function prefiereMovimientoReducido() {
    return Boolean(
      global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function montarPlacaNexus(contenedor, encendida) {
    if (!contenedor) {
      return;
    }
    contenedor.innerHTML = '';
    contenedor.classList.remove('nexus-encendiendo');
    if (app.arte && typeof app.arte.hero === 'function') {
      var svg = app.arte.hero();
      if (encendida) {
        svg.classList.add('is-energizada');
        contenedor.classList.add('nexus-encendiendo');
      }
      contenedor.appendChild(svg);
    }
  }

  function obtenerModuloDesafio(tipo) {
    var mapa = {
      vf: app.desafios && app.desafios.vf,
      vf_justificar: app.desafios && app.desafios.vf,
      opcion: app.desafios && app.desafios.opcion,
      conectar: app.desafios && app.desafios.conectar,
      clasificar: app.desafios && app.desafios.arrastrar,
      ordenar: app.desafios && app.desafios.arrastrar
    };
    return mapa[tipo] || null;
  }

  function destruirDesafioActual() {
    if (instanciaDesafioActual && typeof instanciaDesafioActual.destruir === 'function') {
      instanciaDesafioActual.destruir();
    }
    instanciaDesafioActual = null;
  }

  function poblarInicio() {
    var meta = app.estado.obtenerDatosMeta();
    var ui = app.ui;

    var tituloHud = document.getElementById('hud-titulo');
    var tituloHero = document.getElementById('inicio-titulo');
    var nivelEd = document.getElementById('inicio-nivel-educativo');
    var objetivosEl = document.getElementById('inicio-objetivos');

    if (meta.titulo) {
      if (tituloHud && !tituloHud.querySelector('.hud-titulo-corto')) {
        tituloHud.textContent = meta.titulo;
      }
      if (tituloHero) {
        tituloHero.textContent = meta.titulo;
      }
    }
    if (nivelEd && meta.nivelEducativo) {
      nivelEd.textContent = meta.nivelEducativo;
    }
    if (objetivosEl && Array.isArray(meta.objetivos)) {
      objetivosEl.innerHTML = '';
      meta.objetivos.forEach(function (obj) {
        objetivosEl.appendChild(ui.crearElemento('li', { text: obj }));
      });
    }

    ui.actualizarVolt(document.getElementById('volt-inicio'), 'neutra');
    montarPlacaNexus(document.getElementById('inicio-placa-ilustracion'), false);

    var btnEncender = document.getElementById('btn-encender');
    if (btnEncender) {
      btnEncender.innerHTML = '';
      var iconoPower = ui.crearElemento('span', {
        className: 'btn-power-icono',
        attrs: { 'aria-hidden': 'true' }
      });
      iconoPower.appendChild(ui.crearIconoSVG('power'));
      btnEncender.appendChild(iconoPower);
      btnEncender.appendChild(document.createTextNode('Encender'));
    }

    ui.poblarModalAyuda(app.estado.obtenerComoJugar());
  }

  function actualizarControlesJuego(desafio, snapshot) {
    var numEl = document.getElementById('desafio-numero');
    var tipoEl = document.getElementById('desafio-tipo');
    var intentosEl = document.getElementById('desafio-intentos');
    var enunciadoEl = document.getElementById('desafio-enunciado');
    var escenarioEl = document.getElementById('desafio-escenario');
    var btnPista = document.getElementById('btn-pista');
    var btnContinuar = document.getElementById('btn-continuar');

    if (numEl) {
      numEl.textContent = 'Desafío ' + desafio.orden + ' / ' + snapshot.totalDesafios;
    }
    if (tipoEl) {
      tipoEl.setAttribute('data-tipo', desafio.tipo || '');
      tipoEl.innerHTML = '';
      var mapaIconoTipo = {
        vf: 'check',
        vf_justificar: 'check',
        opcion: 'insignia-diagnosticador',
        conectar: 'rayo',
        clasificar: 'almacenamiento',
        ordenar: 'arriba'
      };
      var iconoTipo =
        app.arte && typeof app.arte.iconoTipo === 'function'
          ? app.arte.iconoTipo(desafio.tipo)
          : app.ui.crearIconoSVG(mapaIconoTipo[desafio.tipo] || 'info');
      if (iconoTipo) {
        tipoEl.appendChild(iconoTipo);
      }
      tipoEl.appendChild(
        app.ui.crearElemento('span', { text: desafio.etiquetaTipo || desafio.tipo })
      );
    }
    if (intentosEl) {
      app.ui.actualizarIntentos(snapshot.runtime.intentosRestantes);
    }
    if (enunciadoEl) {
      enunciadoEl.textContent = desafio.enunciado || '';
    }
    if (escenarioEl) {
      escenarioEl.innerHTML = '';
      escenarioEl.classList.remove('caja-escenario--foto');
      if (desafio.imagenEnunciado && app.ui.crearFotoDispositivo) {
        var fotoEnunciado = app.ui.crearFotoDispositivo(
          {
            imagen: desafio.imagenEnunciado,
            alt: desafio.altEnunciado,
            icono: desafio.iconoEnunciado
          },
          'enunciado-foto'
        );
        // Foto informativa: visible para lectores de pantalla mediante su alt
        fotoEnunciado.removeAttribute('aria-hidden');
        escenarioEl.appendChild(fotoEnunciado);
        escenarioEl.classList.add('caja-escenario--foto');
        escenarioEl.hidden = false;
      } else if (desafio.escenario) {
        var hwIcono = app.ui.crearHwIcono ? app.ui.crearHwIcono(desafio.escenario) : null;
        if (hwIcono) {
          escenarioEl.appendChild(hwIcono);
        }
        escenarioEl.appendChild(
          app.ui.crearElemento('span', {
            className: 'escenario-texto',
            text: desafio.escenario
          })
        );
        escenarioEl.hidden = false;
      } else {
        escenarioEl.hidden = true;
      }
    }

    app.ui.ocultarPista();
    if (btnPista) {
      btnPista.hidden = !desafio.pista;
    }
    app.ui.ocultarFeedback();

    if (btnContinuar) {
      btnContinuar.hidden = true;
    }
  }

  function cargarDesafioActual(enfocarTitulo) {
    destruirDesafioActual();

    var desafio = app.estado.obtenerDesafioActual();
    var snapshot = app.estado.obtenerSnapshot();
    var ui = app.ui;

    if (!desafio) {
      return;
    }

    ui.actualizarHUD(snapshot);
    actualizarControlesJuego(desafio, snapshot);

    var infoNivel = app.estado.obtenerInfoNivel(snapshot.nivelActual);
    var esIntroNivel = snapshot.indiceEnNivel === 0 && infoNivel && infoNivel.introVolt;
    if (esIntroNivel) {
      ui.actualizarDialogoVolt(
        infoNivel.introVoltCorto || infoNivel.introVolt,
        'neutra',
        null,
        infoNivel.introVoltCorto ? infoNivel.introVolt : ''
      );
    } else {
      ui.actualizarDialogoVolt('Analizá este módulo y elegí la respuesta.', 'neutra');
    }

    var contenedor = document.getElementById('desafio-contenedor');
    var modulo = obtenerModuloDesafio(desafio.tipo);
    if (!contenedor || !modulo || typeof modulo.render !== 'function') {
      return;
    }

    instanciaDesafioActual = modulo.render(contenedor, desafio, function (esCorrecto) {
      return manejarResolucion(desafio, esCorrecto);
    });

    if (enfocarTitulo) {
      ui.enfocarElemento(document.getElementById('desafio-enunciado'));
    }
  }

  /** Pista nivel 2: ayuda directa en la interfaz del desafío. */
  function aplicarAyudaDirecta(desafio) {
    var accion = desafio.pista2 && desafio.pista2.accion;
    if (!accion) {
      return;
    }
    if (accion.tipo === 'resaltar') {
      resaltarEnunciado(desafio.enunciado || '', accion.frase || '');
      return;
    }
    if (instanciaDesafioActual && typeof instanciaDesafioActual.aplicarPista2 === 'function') {
      instanciaDesafioActual.aplicarPista2(accion);
    }
  }

  /** Marca una frase del enunciado con <mark> (texto insertado con textContent). */
  function resaltarEnunciado(texto, frase) {
    var el = document.getElementById('desafio-enunciado');
    var pos = frase ? texto.indexOf(frase) : -1;
    if (!el || pos < 0) {
      return;
    }
    el.textContent = '';
    el.appendChild(document.createTextNode(texto.slice(0, pos)));
    var mark = document.createElement('mark');
    mark.className = 'pista-resaltado';
    mark.textContent = frase;
    el.appendChild(mark);
    el.appendChild(document.createTextNode(texto.slice(pos + frase.length)));
  }

  function manejarResolucion(desafio, esCorrecto) {
    var resultado = app.estado.registrarIntento(Boolean(esCorrecto));
    var snapshot = app.estado.obtenerSnapshot();
    var ui = app.ui;

    ui.actualizarHUD(snapshot);
    ui.actualizarIntentos(resultado.intentosRestantes);

    var btnPista = document.getElementById('btn-pista');
    var btnContinuar = document.getElementById('btn-continuar');

    if (resultado.acierto) {
      if (app.audio) {
        app.audio.reproducir('acierto');
      }
      if (btnPista) {
        btnPista.disabled = true;
      }

      ui.actualizarDialogoVolt(
        '¡Módulo calibrado! Sumaste +' + resultado.puntosGanados + ' pts.',
        'feliz',
        'acierto'
      );
      ui.mostrarFeedback({
        tipo: 'acierto',
        titulo: '¡Correcto! +' + resultado.puntosGanados + ' pts',
        frase: '¡Módulo reparado!',
        texto: desafio.feedbackAcierto || 'Excelente diagnóstico.'
      });

      if (btnContinuar) {
        btnContinuar.textContent =
          snapshot.indiceEnNivel === 3 ? 'Finalizar zona' : 'Siguiente desafío';
        btnContinuar.hidden = false;
      }
    } else if (!resultado.resuelto) {
      if (app.audio) {
        app.audio.reproducir('error');
      }
      var quedanPistas =
        snapshot.runtime.pistaNivel < (desafio.pista2 ? 2 : 1) && Boolean(desafio.pista);
      ui.actualizarDialogoVolt(
        quedanPistas ? '¿Probamos con una pista?' : 'Casi. Tenés 1 intento más.',
        'pensando',
        'error'
      );
      if (quedanPistas) {
        ui.sugerirPista();
      }
      ui.mostrarFeedback({
        tipo: 'aviso',
        titulo: 'Todavía no',
        frase: 'Te queda 1 intento. ¡Probá otra vez!'
      });
    } else {
      if (app.audio) {
        app.audio.reproducir('error');
      }
      if (btnPista) {
        btnPista.disabled = true;
      }

      ui.actualizarDialogoVolt(
        'Este módulo quedó sin intentos, pero todavía podés estabilizar la zona.',
        'animo',
        'error'
      );
      ui.mostrarFeedback({
        tipo: 'error',
        titulo: 'Sin intentos (0 pts)',
        frase: 'Mirá la respuesta correcta marcada.',
        texto: desafio.feedbackError || 'Revisá la solución correcta marcada arriba.'
      });

      if (btnContinuar) {
        btnContinuar.textContent =
          snapshot.indiceEnNivel === 3 ? 'Finalizar zona' : 'Siguiente desafío';
        btnContinuar.hidden = false;
      }
    }

    global.requestAnimationFrame(function () {
      var prefiereReducido =
        global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var comportamiento = prefiereReducido ? 'auto' : 'smooth';
      var feedbackEl = document.getElementById('feedback-panel');
      if (feedbackEl && !feedbackEl.hidden && typeof feedbackEl.scrollIntoView === 'function') {
        feedbackEl.scrollIntoView({
          block: 'nearest',
          behavior: comportamiento
        });
      }
      if (btnContinuar && !btnContinuar.hidden && typeof btnContinuar.scrollIntoView === 'function') {
        btnContinuar.scrollIntoView({
          block: 'nearest',
          behavior: comportamiento
        });
      }
    });

    // Teclado: el control respondido queda deshabilitado; el foco no debe perderse.
    // (setTimeout y no requestAnimationFrame: funciona aunque la pestaña esté en segundo plano)
    global.setTimeout(function () {
      var activo = document.activeElement;
      var focoPerdido = !activo || activo === document.body || activo.disabled;
      if (btnContinuar && !btnContinuar.hidden) {
        btnContinuar.focus({ preventScroll: true });
      } else if (focoPerdido) {
        var contenedorDesafio = document.getElementById('desafio-contenedor');
        var siguiente = contenedorDesafio
          ? contenedorDesafio.querySelector('button:not([disabled]), [tabindex="0"]')
          : null;
        if (siguiente) {
          siguiente.focus({ preventScroll: true });
        }
      }
    }, 0);

    return resultado;
  }

  function limpiarCeremonia() {
    var ceremonia = document.getElementById('ceremonia');
    var caja = document.getElementById('caja-misteriosa');
    var bloqueCaja = document.getElementById('ceremonia-caja-bloque');
    var premio = document.getElementById('ceremonia-premio');
    var anuncio = document.getElementById('ceremonia-anuncio');
    ceremoniaTimers.forEach(function (t) {
      global.clearTimeout(t);
    });
    ceremoniaTimers = [];
    if (ceremonia) {
      ceremonia.hidden = true;
    }
    if (caja) {
      caja.classList.remove('is-abierta');
      caja.setAttribute('aria-label', 'Caja misteriosa: tocala para abrirla');
      caja.innerHTML = '';
      caja.onclick = null;
    }
    if (bloqueCaja) {
      bloqueCaja.hidden = false;
    }
    if (premio) {
      premio.hidden = true;
      premio.innerHTML = '';
    }
    if (anuncio) {
      anuncio.textContent = '';
    }
    if (app.confeti) {
      app.confeti.detener();
    }
  }

  function pintarResumen(resumenEl, resumen) {
    if (!resumenEl) {
      return;
    }
    resumenEl.innerHTML = '';
    var chips = app.ui.crearElemento('ul', {
      className: 'resumen-chips',
      attrs: { 'aria-label': 'Resumen de la zona' }
    });
    chips.appendChild(
      app.ui.crearElemento('li', {
        text: resumen.aciertos + ' de ' + resumen.total + ' desafíos (mínimo ' + resumen.minimo + ')'
      })
    );
    chips.appendChild(app.ui.crearElemento('li', { text: resumen.puntosNivel + ' pts en la zona' }));
    resumenEl.appendChild(chips);
  }

  /**
   * Ceremonia al aprobar una zona: caja misteriosa -> insignia(s) -> botón de avance.
   * @param {{nivelCompletado:number, resumen:Object, insignias:string[], textoBoton:string, accion:Object}} opciones
   */
  function mostrarCeremonia(opciones) {
    destruirDesafioActual();
    limpiarCeremonia();
    var ui = app.ui;
    var reducido = prefiereMovimientoReducido();
    var infoNivel = app.estado.obtenerInfoNivel(opciones.nivelCompletado);

    ui.actualizarHUD(app.estado.obtenerSnapshot());
    ui.mostrarVista('transicion');

    var panel = document.querySelector('#vista-transicion .panel-transicion');
    var tituloEl = document.getElementById('transicion-titulo');
    var textoEl = document.getElementById('transicion-texto');
    var btnAccion = document.getElementById('btn-transicion-accion');
    var ceremonia = document.getElementById('ceremonia');
    var caja = document.getElementById('caja-misteriosa');
    var bloqueCaja = document.getElementById('ceremonia-caja-bloque');
    var premio = document.getElementById('ceremonia-premio');
    var anuncio = document.getElementById('ceremonia-anuncio');
    var mano = document.getElementById('ceremonia-mano');
    var placa = document.getElementById('transicion-placa');

    if (panel) {
      panel.classList.remove('power-on-anim');
    }
    if (placa) {
      placa.innerHTML = '';
      placa.hidden = true;
    }
    ui.actualizarVolt(document.getElementById('transicion-volt'), 'celebrando');
    if (tituloEl) {
      tituloEl.textContent = '¡' + (infoNivel ? infoNivel.nombre : 'Zona') + ' estabilizada!';
    }
    if (textoEl) {
      textoEl.textContent = 'Ganaste un premio.';
    }
    pintarResumen(document.getElementById('transicion-resumen'), opciones.resumen);

    if (btnAccion) {
      btnAccion.hidden = true;
      btnAccion.textContent = opciones.textoBoton;
    }
    accionTransicionPendiente = opciones.accion;

    if (caja && app.insignias) {
      caja.appendChild(app.insignias.crearCajaSVG());
    }
    if (mano && app.insignias && !mano.firstChild) {
      mano.appendChild(app.insignias.crearManoSVG());
    }
    if (ceremonia) {
      ceremonia.hidden = false;
    }
    if (app.audio) {
      app.audio.reproducir('victoria');
    }

    function mostrarPremio() {
      if (bloqueCaja) {
        bloqueCaja.hidden = true;
      }
      if (premio) {
        premio.innerHTML = '';
        opciones.insignias.forEach(function (id) {
          var info = app.insignias.datos(id);
          var nivel = app.insignias.nivel(id);
          var fig = ui.crearElemento('figure', { className: 'premio-insignia' });
          fig.appendChild(app.insignias.crearSVG(id));
          var cap = ui.crearElemento('figcaption', {});
          cap.appendChild(
            ui.crearElemento('span', {
              className: 'premio-nivel',
              text: nivel === 'oro' ? 'Oro' : nivel === 'plata' ? 'Plata' : 'Bronce'
            })
          );
          cap.appendChild(ui.crearElemento('h3', { className: 'premio-nombre', text: info.nombre }));
          cap.appendChild(ui.crearElemento('p', { className: 'premio-frase', text: info.frase || '' }));
          fig.appendChild(cap);
          premio.appendChild(fig);
          app.insignias.desbloquearEnBandeja(id);
        });
        premio.hidden = false;
      }
      if (app.audio) {
        app.audio.reproducir('insignia');
      }
      if (anuncio) {
        anuncio.textContent = opciones.insignias
          .map(function (id) {
            return 'Ganaste la insignia ' + app.insignias.datos(id).nombre;
          })
          .join('. ');
      }
    }

    function abrirCaja() {
      if (!caja || caja.classList.contains('is-abierta')) {
        return;
      }
      caja.classList.add('is-abierta');
      caja.setAttribute('aria-label', 'Caja abierta');
      if (app.audio) {
        app.audio.reproducir('caja');
      }
      if (app.confeti) {
        app.confeti.iniciar(document.getElementById('confeti-ceremonia'));
      }
      ceremoniaTimers.push(global.setTimeout(mostrarPremio, reducido ? 450 : 900));
      ceremoniaTimers.push(
        global.setTimeout(function () {
          if (btnAccion) {
            btnAccion.hidden = false;
            ui.enfocarElemento(btnAccion);
          }
        }, reducido ? 1100 : 1900)
      );
    }

    if (caja) {
      // <button>: responde a clic, toque, Enter y Espacio
      caja.onclick = abrirCaja;
      ui.enfocarElemento(caja);
    }
  }

  function mostrarTransicion(transicion) {
    var resumen = transicion.resumen;

    if (transicion.aprobado && transicion.nivelCompletado === 1) {
      var infoN2 = app.estado.obtenerInfoNivel(2);
      mostrarCeremonia({
        nivelCompletado: 1,
        resumen: resumen,
        insignias: ['tecnico'],
        textoBoton: 'Siguiente fase' + (infoN2 ? ': ' + infoN2.nombre : ''),
        accion: { tipo: 'avanzar', nivel: 2 }
      });
      return;
    }

    // Zona no aprobada: misma lógica de reintento, Volt con pose "ánimo" y sin caja
    destruirDesafioActual();
    limpiarCeremonia();
    var ui = app.ui;
    var infoNivel = app.estado.obtenerInfoNivel(transicion.nivelCompletado);
    ui.actualizarHUD(app.estado.obtenerSnapshot());
    ui.mostrarVista('transicion');

    var panelTransicion = document.querySelector('#vista-transicion .panel-transicion');
    var tituloEl = document.getElementById('transicion-titulo');
    var textoEl = document.getElementById('transicion-texto');
    var btnAccion = document.getElementById('btn-transicion-accion');
    var placa = document.getElementById('transicion-placa');

    if (panelTransicion) {
      panelTransicion.classList.remove('power-on-anim');
    }
    if (placa) {
      placa.hidden = false;
    }
    montarPlacaNexus(placa, false);
    ui.actualizarVolt(document.getElementById('transicion-volt'), 'animo');
    if (tituloEl) {
      tituloEl.textContent = '¡Casi! Reintentemos ' + (infoNivel ? infoNivel.nombre : 'la zona');
    }
    if (textoEl) {
      textoEl.textContent =
        'Necesitás ' + resumen.minimo + ' de ' + resumen.total + ' desafíos. ¡Vos podés!';
    }
    pintarResumen(document.getElementById('transicion-resumen'), resumen);
    if (btnAccion) {
      btnAccion.hidden = false;
      btnAccion.textContent = 'Reintentar zona';
    }
    accionTransicionPendiente = { tipo: 'reintentar', nivel: transicion.nivelCompletado };
    ui.enfocarElemento(tituloEl);
  }

  function mostrarCierre() {
    destruirDesafioActual();
    var ui = app.ui;
    var snapshot = app.estado.obtenerSnapshot();
    var datosCierre = app.estado.obtenerDatosCierre();

    ui.actualizarHUD(snapshot);
    ui.mostrarVista('cierre');
    ui.actualizarVolt(document.getElementById('volt-cierre'), 'celebrando');

    var puntajeEl = document.getElementById('cierre-puntaje');

    if (puntajeEl) {
      if (countUpRafId !== null) {
        global.cancelAnimationFrame(countUpRafId);
        countUpRafId = null;
      }
      var objetivoPts = datosCierre.puntajeTotal || 0;
      var maxPts = datosCierre.puntajeMaximo || 800;

      if (prefiereMovimientoReducido() || objetivoPts === 0) {
        puntajeEl.textContent = objetivoPts + ' / ' + maxPts + ' pts';
      } else {
        var inicioCount = null;
        var duracionCount = 1200;
        puntajeEl.textContent = '0 / ' + maxPts + ' pts';
        var animarCountUp = function (ts) {
          if (inicioCount === null) {
            inicioCount = ts;
          }
          var progreso = Math.min(1, (ts - inicioCount) / duracionCount);
          var easing = 1 - Math.pow(1 - progreso, 3);
          var valorActual = Math.round(objetivoPts * easing);
          puntajeEl.textContent = valorActual + ' / ' + maxPts + ' pts';
          if (progreso < 1) {
            countUpRafId = global.requestAnimationFrame(animarCountUp);
          } else {
            puntajeEl.textContent = objetivoPts + ' / ' + maxPts + ' pts';
            countUpRafId = null;
          }
        };
        countUpRafId = global.requestAnimationFrame(animarCountUp);
      }
    }

    if (app.certificado) {
      // Galería de insignias, certificado y aprendizajes en tarjetas
      app.certificado.render(datosCierre);
    }

    if (app.audio) {
      app.audio.reproducir('victoria');
    }
    if (app.confeti) {
      app.confeti.iniciar(document.getElementById('confeti-canvas'));
    }

    ui.enfocarElemento(document.getElementById('cierre-titulo'));
  }

  function iniciarNuevaPartida() {
    if (encendidoTimerId !== null) {
      global.clearTimeout(encendidoTimerId);
      encendidoTimerId = null;
    }
    if (countUpRafId !== null) {
      global.cancelAnimationFrame(countUpRafId);
      countUpRafId = null;
    }
    var btnEncender = document.getElementById('btn-encender');
    if (btnEncender) {
      btnEncender.disabled = false;
    }
    montarPlacaNexus(document.getElementById('inicio-placa-ilustracion'), false);
    if (app.confeti) {
      app.confeti.detener();
    }
    app.estado.iniciarJuego();
    limpiarCeremonia();
    if (app.insignias) {
      app.insignias.sincronizarBandeja(app.estado.obtenerSnapshot().insignias);
    }
    app.ui.mostrarVista('juego');
    cargarDesafioActual(true);
  }

  function enlazarEventos() {
    var btnSonido = document.getElementById('btn-sonido');
    var btnAyudaHud = document.getElementById('btn-ayuda-hud');
    var btnComoJugar = document.getElementById('btn-como-jugar');
    var btnEncender = document.getElementById('btn-encender');
    var btnPista = document.getElementById('btn-pista');
    var btnContinuar = document.getElementById('btn-continuar');
    var btnTransicion = document.getElementById('btn-transicion-accion');
    var btnJugarNuevo = document.getElementById('btn-jugar-nuevo');

    if (btnSonido) {
      btnSonido.addEventListener('click', function () {
        var activo = app.audio ? app.audio.alternar() : false;
        app.ui.actualizarBotonSonido(activo);
      });
    }

    if (btnAyudaHud) {
      btnAyudaHud.addEventListener('click', function () {
        if (app.audio) {
          app.audio.reproducir('clic');
        }
        app.ui.abrirModalAyuda(btnAyudaHud);
      });
    }

    if (btnComoJugar) {
      btnComoJugar.addEventListener('click', function () {
        if (app.audio) {
          app.audio.reproducir('clic');
        }
        app.ui.abrirModalAyuda(btnComoJugar);
      });
    }

    if (btnEncender) {
      btnEncender.addEventListener('click', function () {
        if (encendidoTimerId !== null) {
          return;
        }
        if (app.audio) {
          app.audio.reproducir('encendido');
        }
        if (prefiereMovimientoReducido()) {
          iniciarNuevaPartida();
          return;
        }
        btnEncender.disabled = true;
        var placaInicio = document.getElementById('inicio-placa-ilustracion');
        if (placaInicio) {
          placaInicio.classList.add('nexus-encendiendo');
          var svgHero = placaInicio.querySelector('.nexus-hero-svg');
          if (svgHero) {
            svgHero.classList.add('is-energizada');
          }
        }
        encendidoTimerId = global.setTimeout(function () {
          encendidoTimerId = null;
          iniciarNuevaPartida();
        }, 900);
      });
    }

    if (btnPista) {
      btnPista.addEventListener('click', function () {
        var desafio = app.estado.obtenerDesafioActual();
        if (!desafio || !desafio.pista) {
          return;
        }
        var nivel = app.estado.usarPista();
        if (!nivel) {
          return;
        }
        if (app.audio) {
          app.audio.reproducir('pista');
        }
        app.ui.mostrarPista(nivel, desafio);
        if (nivel === 1) {
          app.ui.actualizarDialogoVolt('¡Pista activada! Cuesta −5 pts.', 'pensando');
        } else {
          aplicarAyudaDirecta(desafio);
          app.ui.actualizarDialogoVolt('¡Más ayuda en pantalla! −5 pts más.', 'pensando');
        }
      });
    }

    if (btnContinuar) {
      btnContinuar.addEventListener('click', function () {
        if (app.audio) {
          app.audio.reproducir('clic');
        }
        var siguiente = app.estado.avanzarPaso();
        if (siguiente.tipo === 'desafio') {
          cargarDesafioActual(true);
        } else if (siguiente.tipo === 'transicion') {
          mostrarTransicion(siguiente);
        } else if (siguiente.tipo === 'cierre') {
          var snapCierre = app.estado.obtenerSnapshot();
          var ganadas = ['diagnosticador'];
          if (snapCierre.insignias.overclock) {
            ganadas.push('overclock');
          }
          mostrarCeremonia({
            nivelCompletado: 2,
            resumen: siguiente.resumen,
            insignias: ganadas,
            textoBoton: 'Ver certificado',
            accion: { tipo: 'cierre' }
          });
        }
      });
    }

    if (btnTransicion) {
      btnTransicion.addEventListener('click', function () {
        if (!accionTransicionPendiente) {
          return;
        }
        if (powerOnTimerId !== null) {
          return;
        }
        var accion = accionTransicionPendiente;
        if (app.audio) {
          app.audio.reproducir('encendido');
        }
        if (accion.tipo === 'cierre') {
          accionTransicionPendiente = null;
          limpiarCeremonia();
          mostrarCierre();
          return;
        }
        var continuar = function () {
          powerOnTimerId = null;
          accionTransicionPendiente = null;
          limpiarCeremonia();
          if (accion.tipo === 'avanzar') {
            app.estado.avanzarANivel(accion.nivel);
          } else {
            app.estado.reintentarNivel(accion.nivel);
            if (app.insignias) {
              app.insignias.sincronizarBandeja(app.estado.obtenerSnapshot().insignias);
            }
          }
          app.ui.mostrarVista('juego');
          cargarDesafioActual(true);
        };
        if (accion.tipo === 'avanzar' && !prefiereMovimientoReducido()) {
          // Transición power-on existente hacia la zona siguiente
          var panelT = document.querySelector('#vista-transicion .panel-transicion');
          var placaT = document.getElementById('transicion-placa');
          if (placaT) {
            placaT.hidden = false;
            montarPlacaNexus(placaT, true);
          }
          if (panelT) {
            panelT.classList.remove('power-on-anim');
            void panelT.offsetWidth;
            panelT.classList.add('power-on-anim');
          }
          btnTransicion.disabled = true;
          powerOnTimerId = global.setTimeout(function () {
            btnTransicion.disabled = false;
            continuar();
          }, 1000);
          return;
        }
        continuar();
      });
    }

    if (btnJugarNuevo) {
      btnJugarNuevo.addEventListener('click', function () {
        if (app.audio) {
          app.audio.reproducir('encendido');
        }
        iniciarNuevaPartida();
      });
    }
  }

  function inicializar() {
    if (!global.JUEGO_DATA) {
      return;
    }
    app.ui.inicializarModal();
    app.ui.actualizarBotonSonido(false);
    poblarInicio();
    app.estado.establecerVista('inicio');
    app.ui.mostrarVista('inicio');
    app.ui.actualizarHUD(app.estado.obtenerSnapshot());
    enlazarEventos();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inicializar);
  } else {
    inicializar();
  }
})(window);
