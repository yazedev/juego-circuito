(function (global) {
  'use strict';

  var app = (global.CircuitoApp = global.CircuitoApp || {});
  var SVG_NS = 'http://www.w3.org/2000/svg';

  var ultimoFocoAntesModal = null;
  var modalAbierto = false;
  var ultimoPuntajeHUD = 0;
  var timerPuntosFlotante = null;
  var timerReaccionVolt = null;
  var globosInicializados = false;

  /**
   * Crea un elemento HTML con clases, atributos y texto seguro.
   * @param {string} tag
   * @param {Object} [opts]
   * @returns {HTMLElement}
   */
  function crearElemento(tag, opts) {
    var el = document.createElement(tag);
    if (!opts) {
      return el;
    }
    if (opts.className) {
      el.className = opts.className;
    }
    if (opts.text !== undefined && opts.text !== null) {
      el.textContent = String(opts.text);
    }
    if (opts.attrs) {
      Object.keys(opts.attrs).forEach(function (k) {
        if (opts.attrs[k] !== undefined && opts.attrs[k] !== null) {
          el.setAttribute(k, String(opts.attrs[k]));
        }
      });
    }
    return el;
  }

  function svgEl(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        el.setAttribute(k, String(attrs[k]));
      });
    }
    return el;
  }

  /**
   * Genera el SVG inline original del personaje robot-chip Volt.
   * Incluye aria-hidden="true" para evitar lecturas duplicadas.
   * @param {'neutra'|'feliz'|'pensando'|'triste'} [expresion='neutra']
   * @returns {SVGSVGElement}
   */
  function crearVoltSVG(expresion) {
    var modo = expresion || 'neutra';
    if (app.arte && typeof app.arte.volt === 'function') {
      var arteVolt = app.arte.volt(modo);
      if (arteVolt && arteVolt.nodeType === 1) {
        return arteVolt;
      }
    }
    var svg = svgEl('svg', {
      viewBox: '0 0 120 120',
      width: '88',
      height: '88',
      class: 'volt-svg volt-svg--' + modo,
      'aria-hidden': 'true',
      focusable: 'false'
    });

    var colorCuerpo = '#0A1B14';
    var colorBorde = '#E8B04A';
    var colorPin = '#C77B3A';
    var colorLed = '#5CFFB0';
    var colorOjo = '#5CFFB0';

    if (modo === 'feliz') {
      colorBorde = '#5CFFB0';
      colorLed = '#5CFFB0';
      colorOjo = '#5CFFB0';
    } else if (modo === 'pensando') {
      colorBorde = '#E8B04A';
      colorLed = '#E8B04A';
      colorOjo = '#E8B04A';
    } else if (modo === 'triste') {
      colorBorde = '#FF5C7A';
      colorLed = '#FF5C7A';
      colorOjo = '#FF8DA1';
    }

    // Pines metálicos laterales e inferiores del microchip
    var pines = [
      { x: 10, y: 40, w: 12, h: 6 },
      { x: 10, y: 56, w: 12, h: 6 },
      { x: 10, y: 72, w: 12, h: 6 },
      { x: 98, y: 40, w: 12, h: 6 },
      { x: 98, y: 56, w: 12, h: 6 },
      { x: 98, y: 72, w: 12, h: 6 },
      { x: 38, y: 98, w: 7, h: 12 },
      { x: 56, y: 98, w: 7, h: 12 },
      { x: 74, y: 98, w: 7, h: 12 }
    ];
    pines.forEach(function (p) {
      svg.appendChild(
        svgEl('rect', {
          x: p.x,
          y: p.y,
          width: p.w,
          height: p.h,
          rx: 2,
          fill: colorPin
        })
      );
    });

    // Antena condensadora superior
    var grupoAntena = svgEl('g', { class: 'volt-antena' });
    grupoAntena.appendChild(
      svgEl('line', {
        x1: 60,
        y1: 26,
        x2: 60,
        y2: 14,
        stroke: colorPin,
        'stroke-width': 4,
        'stroke-linecap': 'round'
      })
    );
    grupoAntena.appendChild(
      svgEl('circle', {
        cx: 60,
        cy: 11,
        r: 5.5,
        fill: colorLed
      })
    );
    svg.appendChild(grupoAntena);

    // Cápsula del robot-chip con muesca técnica en la esquina superior izquierda
    svg.appendChild(
      svgEl('path', {
        d: 'M32 26 H90 A8 8 0 0 1 98 34 V90 A8 8 0 0 1 90 98 H30 A8 8 0 0 1 22 90 V36 Z',
        fill: '#12372A',
        stroke: colorBorde,
        'stroke-width': 3.5,
        'stroke-linejoin': 'round'
      })
    );

    // Visor interno
    svg.appendChild(
      svgEl('rect', {
        x: 31,
        y: 38,
        width: 58,
        height: 46,
        rx: 9,
        fill: colorCuerpo,
        stroke: '#275343',
        'stroke-width': 2
      })
    );

    // Expresión facial en el visor
    if (modo === 'neutra') {
      svg.appendChild(svgEl('circle', { cx: 46, cy: 56, r: 5, fill: colorOjo }));
      svg.appendChild(svgEl('circle', { cx: 74, cy: 56, r: 5, fill: colorOjo }));
      svg.appendChild(
        svgEl('path', {
          d: 'M48 72 Q60 76 72 72',
          fill: 'none',
          stroke: colorOjo,
          'stroke-width': 3,
          'stroke-linecap': 'round'
        })
      );
    } else if (modo === 'feliz') {
      svg.appendChild(
        svgEl('path', {
          d: 'M40 58 Q46 49 52 58',
          fill: 'none',
          stroke: colorOjo,
          'stroke-width': 3.5,
          'stroke-linecap': 'round'
        })
      );
      svg.appendChild(
        svgEl('path', {
          d: 'M68 58 Q74 49 80 58',
          fill: 'none',
          stroke: colorOjo,
          'stroke-width': 3.5,
          'stroke-linecap': 'round'
        })
      );
      svg.appendChild(
        svgEl('path', {
          d: 'M45 69 Q60 81 75 69',
          fill: 'none',
          stroke: colorOjo,
          'stroke-width': 3.5,
          'stroke-linecap': 'round'
        })
      );
      // Destello energético junto a la antena
      svg.appendChild(
        svgEl('path', {
          d: 'M78 14 L82 8 L81 13 L86 13 L80 20 L81 15 Z',
          fill: '#facc15'
        })
      );
    } else if (modo === 'pensando') {
      svg.appendChild(svgEl('circle', { cx: 46, cy: 55, r: 5.5, fill: colorOjo }));
      svg.appendChild(
        svgEl('line', {
          x1: 68,
          y1: 55,
          x2: 80,
          y2: 53,
          stroke: colorOjo,
          'stroke-width': 3.5,
          'stroke-linecap': 'round'
        })
      );
      svg.appendChild(
        svgEl('path', {
          d: 'M48 73 Q54 69 60 73 T72 73',
          fill: 'none',
          stroke: colorOjo,
          'stroke-width': 3,
          'stroke-linecap': 'round'
        })
      );
      svg.appendChild(svgEl('circle', { cx: 82, cy: 14, r: 2.5, fill: colorLed }));
      svg.appendChild(svgEl('circle', { cx: 90, cy: 9, r: 3.5, fill: colorLed }));
    } else if (modo === 'triste') {
      svg.appendChild(
        svgEl('path', {
          d: 'M40 53 L52 58',
          stroke: colorOjo,
          'stroke-width': 3.5,
          'stroke-linecap': 'round'
        })
      );
      svg.appendChild(
        svgEl('path', {
          d: 'M80 53 L68 58',
          stroke: colorOjo,
          'stroke-width': 3.5,
          'stroke-linecap': 'round'
        })
      );
      svg.appendChild(svgEl('circle', { cx: 46, cy: 61, r: 3.2, fill: colorOjo }));
      svg.appendChild(svgEl('circle', { cx: 74, cy: 61, r: 3.2, fill: colorOjo }));
      svg.appendChild(
        svgEl('path', {
          d: 'M47 76 Q60 67 73 76',
          fill: 'none',
          stroke: colorOjo,
          'stroke-width': 3.2,
          'stroke-linecap': 'round'
        })
      );
    }

    return svg;
  }

  function actualizarVolt(contenedor, expresion) {
    if (!contenedor) {
      return;
    }
    contenedor.innerHTML = '';
    contenedor.appendChild(crearVoltSVG(expresion));
  }

  /**
   * Crea iconos SVG reutilizables de interfaz (siempre aria-hidden="true").
   * @param {string} nombre
   * @returns {SVGSVGElement}
   */
  function crearIconoSVG(nombre) {
    var svg = svgEl('svg', {
      viewBox: '0 0 24 24',
      width: '18',
      height: '18',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2.2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
      focusable: 'false'
    });

    if (nombre === 'check') {
      svg.appendChild(svgEl('polyline', { points: '20 6 9 17 4 12' }));
    } else if (nombre === 'error') {
      svg.appendChild(svgEl('line', { x1: 18, y1: 6, x2: 6, y2: 18 }));
      svg.appendChild(svgEl('line', { x1: 6, y1: 6, x2: 18, y2: 18 }));
    } else if (nombre === 'pista') {
      svg.appendChild(
        svgEl('path', {
          d: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.7.5 1.2 1.3 1.3 2.1h4.4c.1-.8.6-1.6 1.3-2.1A6 6 0 0 0 12 3z'
        })
      );
    } else if (nombre === 'sonido-on') {
      svg.appendChild(svgEl('polygon', { points: '11 5 6 9 2 9 2 15 6 15 11 19 11 5' }));
      svg.appendChild(svgEl('path', { d: 'M15.5 8.5a5 5 0 0 1 0 7' }));
      svg.appendChild(svgEl('path', { d: 'M18.5 5.5a9 9 0 0 1 0 13' }));
    } else if (nombre === 'sonido-off') {
      svg.appendChild(svgEl('polygon', { points: '11 5 6 9 2 9 2 15 6 15 11 19 11 5' }));
      svg.appendChild(svgEl('line', { x1: 22, y1: 9, x2: 16, y2: 15 }));
      svg.appendChild(svgEl('line', { x1: 16, y1: 9, x2: 22, y2: 15 }));
    } else if (nombre === 'arriba') {
      svg.appendChild(svgEl('polyline', { points: '18 15 12 9 6 15' }));
    } else if (nombre === 'abajo') {
      svg.appendChild(svgEl('polyline', { points: '6 9 12 15 18 9' }));
    } else if (nombre === 'limpiar') {
      svg.appendChild(svgEl('path', { d: 'M3 12a9 9 0 1 0 3-6.7L3 8' }));
      svg.appendChild(svgEl('polyline', { points: '3 3 3 8 8 8' }));
    } else if (nombre === 'insignia-tecnico') {
      svg.appendChild(svgEl('rect', { x: 5, y: 5, width: 14, height: 14, rx: 3 }));
      svg.appendChild(svgEl('path', { d: 'M9 1v4M15 1v4M9 19v4M15 19v4M1 9h4M1 15h4M19 9h4M19 15h4' }));
    } else if (nombre === 'insignia-diagnosticador') {
      svg.appendChild(svgEl('circle', { cx: 11, cy: 11, r: 7 }));
      svg.appendChild(svgEl('line', { x1: 21, y1: 21, x2: 16.65, y2: 16.65 }));
      svg.appendChild(svgEl('polyline', { points: '8 11 10 13 14 9' }));
    } else if (nombre === 'insignia-overclock') {
      svg.appendChild(svgEl('polygon', { points: '13 2 3 14 12 14 11 22 21 10 12 10 13 2' }));
    } else if (nombre === 'rayo') {
      svg.appendChild(svgEl('polygon', { points: '13 2 3 14 12 14 11 22 21 10 12 10 13 2' }));
    } else if (nombre === 'info') {
      svg.appendChild(svgEl('circle', { cx: 12, cy: 12, r: 9 }));
      svg.appendChild(svgEl('line', { x1: 12, y1: 16, x2: 12, y2: 12 }));
      svg.appendChild(svgEl('line', { x1: 12, y1: 8, x2: 12.01, y2: 8 }));
    } else if (nombre === 'entrada') {
      svg.appendChild(svgEl('path', { d: 'M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4' }));
      svg.appendChild(svgEl('polyline', { points: '10 17 15 12 10 7' }));
      svg.appendChild(svgEl('line', { x1: 15, y1: 12, x2: 3, y2: 12 }));
    } else if (nombre === 'salida') {
      svg.appendChild(svgEl('path', { d: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4' }));
      svg.appendChild(svgEl('polyline', { points: '16 17 21 12 16 7' }));
      svg.appendChild(svgEl('line', { x1: 21, y1: 12, x2: 9, y2: 12 }));
    } else if (nombre === 'almacenamiento') {
      svg.appendChild(svgEl('ellipse', { cx: 12, cy: 5, rx: 8, ry: 3 }));
      svg.appendChild(svgEl('path', { d: 'M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5' }));
      svg.appendChild(svgEl('path', { d: 'M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3' }));
    } else if (nombre === 'power') {
      svg.appendChild(svgEl('path', { d: 'M18.36 6.64a9 9 0 1 1-12.73 0' }));
      svg.appendChild(svgEl('line', { x1: 12, y1: 2, x2: 12, y2: 12 }));
    } else if (nombre === 'candado') {
      svg.appendChild(svgEl('rect', { x: 4, y: 11, width: 16, height: 10, rx: 2 }));
      svg.appendChild(svgEl('path', { d: 'M8 11V7a4 4 0 0 1 8 0v4' }));
    }

    return svg;
  }

  /**
   * Crea un contenedor .hw-icono si app.arte.iconoParaTexto devuelve un icono válido.
   * @param {string} texto
   * @returns {HTMLElement|null}
   */
  /**
   * Foto real de un dispositivo dentro de un marco. Si falta o no carga,
   * se reemplaza por el SVG del dispositivo (nunca queda un hueco).
   * @param {{imagen:string, alt?:string, icono?:string, texto?:string}} item
   * @param {string} [clase] clase del marco
   * @returns {HTMLElement}
   */
  function crearFotoDispositivo(item, clase) {
    var marco = crearElemento('span', {
      className: clase || 'chip-foto',
      attrs: { 'aria-hidden': 'true' }
    });
    var img = document.createElement('img');
    img.alt = item.alt || item.texto || '';
    img.decoding = 'async';
    img.draggable = false;

    function usarRespaldo() {
      var svg =
        app.arte && typeof app.arte.icono === 'function' ? app.arte.icono(item.icono) : null;
      marco.innerHTML = '';
      marco.classList.add('foto--respaldo', 'chip-foto--respaldo');
      if (svg) {
        marco.appendChild(svg);
      }
    }

    img.addEventListener('error', usarRespaldo);
    img.src = item.imagen;
    marco.appendChild(img);
    return marco;
  }

  /**
   * Marca una opción como descartada por la pista nivel 2 (icono + texto, nunca solo color).
   * @param {HTMLButtonElement} btn
   */
  function marcarDescartada(btn) {
    if (!btn || btn.classList.contains('is-descartada')) {
      return;
    }
    btn.disabled = true;
    btn.classList.remove('is-seleccionada');
    btn.classList.add('is-bloqueada', 'is-descartada');
    btn.setAttribute('aria-checked', 'false');
    var estado = btn.querySelector('.opcion-estado');
    if (estado) {
      estado.innerHTML = '';
      estado.appendChild(crearIconoSVG('error'));
      estado.appendChild(document.createTextNode(' Descartada'));
    }
  }

  function crearHwIcono(texto) {
    if (!app.arte || typeof app.arte.iconoParaTexto !== 'function' || !texto) {
      return null;
    }
    var icono = app.arte.iconoParaTexto(texto);
    if (!icono || icono.nodeType !== 1) {
      return null;
    }
    if (icono.classList && icono.classList.contains('hw-icono')) {
      icono.setAttribute('aria-hidden', 'true');
      return icono;
    }
    var wrap = crearElemento('span', {
      className: 'hw-icono',
      attrs: { 'aria-hidden': 'true' }
    });
    wrap.appendChild(icono);
    return wrap;
  }

  function actualizarBotonSonido(activo) {
    var btn = document.getElementById('btn-sonido');
    if (!btn) {
      return;
    }
    btn.setAttribute('aria-pressed', activo ? 'true' : 'false');
    btn.setAttribute('aria-label', activo ? 'Silenciar sonido' : 'Activar sonido');
    btn.classList.toggle('is-activo', activo);

    var contenedorIcono = btn.querySelector('.icono-svg');
    if (contenedorIcono) {
      contenedorIcono.innerHTML = '';
      contenedorIcono.appendChild(crearIconoSVG(activo ? 'sonido-on' : 'sonido-off'));
    }
    var textoSonido = btn.querySelector('.sonido-texto');
    if (textoSonido) {
      textoSonido.textContent = activo ? 'Sonido: On' : 'Sonido: Off';
    }
  }

  function actualizarHUD(snapshot) {
    var fill = document.getElementById('energia-fill');
    var texto = document.getElementById('energia-texto');
    var puntaje = document.getElementById('hud-puntaje');
    var flotante = document.getElementById('hud-puntos-flotante');
    var nivel = document.getElementById('hud-nivel');
    var trazas = document.getElementById('trazas-pcb');

    document.documentElement.style.setProperty(
      '--energia',
      String((snapshot.energiaPorcentaje || 0) / 100)
    );
    document.body.setAttribute(
      'data-zona',
      snapshot.vistaActual === 'inicio' ? '1' : String(snapshot.nivelActual || 1)
    );

    if (fill) {
      fill.style.width = snapshot.energiaPorcentaje + '%';
      fill.setAttribute('aria-valuenow', String(snapshot.energiaPorcentaje));
    }
    if (texto) {
      texto.textContent =
        snapshot.energiaPorcentaje +
        '% (' +
        snapshot.aciertosTotales +
        '/' +
        snapshot.totalDesafios +
        ')';
    }
    if (puntaje) {
      puntaje.textContent = snapshot.puntajeTotal + ' / ' + snapshot.puntajeMaximo + ' pts';
    }

    var puntajeActual = snapshot.puntajeTotal || 0;
    var delta = puntajeActual - ultimoPuntajeHUD;
    ultimoPuntajeHUD = puntajeActual;
    if (flotante && delta > 0) {
      if (timerPuntosFlotante) {
        global.clearTimeout(timerPuntosFlotante);
      }
      flotante.hidden = false;
      flotante.textContent = '+' + delta + ' pts';
      flotante.classList.remove('is-visible');
      void flotante.offsetWidth;
      flotante.classList.add('is-visible');
      timerPuntosFlotante = global.setTimeout(function () {
        flotante.classList.remove('is-visible');
        flotante.textContent = '';
        flotante.hidden = true;
        timerPuntosFlotante = null;
      }, 1200);
    }

    if (nivel) {
      if (snapshot.vistaActual === 'inicio') {
        nivel.textContent = 'Inicio';
      } else if (snapshot.vistaActual === 'cierre') {
        nivel.textContent = 'Completado';
      } else {
        var infoNivel = app.estado && app.estado.obtenerInfoNivel(snapshot.nivelActual);
        var nombreCompleto = infoNivel
          ? 'Nivel ' + snapshot.nivelActual + ' · ' + infoNivel.nombre
          : 'Nivel ' + snapshot.nivelActual;
        var nombreCorto =
          snapshot.nivelActual === 2 ? 'N2 · Diagnóstico' : 'N' + snapshot.nivelActual + ' · Núcleo';
        nivel.innerHTML = '';
        nivel.appendChild(
          crearElemento('span', { className: 'nivel-completo', text: nombreCompleto })
        );
        nivel.appendChild(
          crearElemento('span', { className: 'nivel-corto', text: nombreCorto })
        );
      }
    }

    if (trazas && Array.isArray(snapshot.resultados)) {
      snapshot.resultados.forEach(function (res, i) {
        var path = trazas.querySelector('[data-traza="' + i + '"]');
        var nodo = trazas.querySelector('[data-nodo="' + i + '"]');
        var grupo = trazas.querySelector('[data-grupo="' + i + '"]');
        var esActual = snapshot.indiceGlobalActual === i;

        var estadoStr = esActual ? 'actual' : res.estado;
        [path, nodo, grupo].forEach(function (el) {
          if (!el) {
            return;
          }
          el.setAttribute('data-estado', estadoStr);
          el.classList.remove('is-activa', 'is-resuelta', 'is-fallida');
          if (res.estado === 'acierto') {
            el.classList.add('is-resuelta');
          } else if (res.estado === 'fallo') {
            el.classList.add('is-fallida');
          } else if (esActual) {
            el.classList.add('is-activa');
          }
        });

        if (grupo) {
          var numSvg = grupo.querySelector('.traza-numero');
          var checkSvg = grupo.querySelector('.traza-check');
          if (numSvg) {
            numSvg.style.display = res.estado === 'acierto' ? 'none' : '';
            if (res.estado === 'fallo') {
              numSvg.setAttribute('fill', 'var(--color-texto-coral)');
            } else if (esActual) {
              numSvg.setAttribute('fill', 'var(--color-dorado)');
            } else {
              numSvg.setAttribute('fill', 'var(--color-texto-suave)');
            }
          }
          if (checkSvg) {
            checkSvg.style.display = res.estado === 'acierto' ? 'inline' : 'none';
          }
        }
      });
    }
  }

  function mostrarVista(nombreVista) {
    var mapa = {
      inicio: document.getElementById('vista-inicio'),
      juego: document.getElementById('vista-juego'),
      transicion: document.getElementById('vista-transicion'),
      cierre: document.getElementById('vista-cierre')
    };

    Object.keys(mapa).forEach(function (clave) {
      var el = mapa[clave];
      if (!el) {
        return;
      }
      var activa = clave === nombreVista;
      el.classList.toggle('is-activa', activa);
      el.hidden = !activa;
    });
  }

  /**
   * Cambia el diálogo de Volt (máx. 12 palabras visibles).
   * @param {string} texto frase corta visible
   * @param {string} [expresion]
   * @param {string} [reaccion] 'acierto' | 'error'
   * @param {string} [detalle] explicación completa detrás de "Saber más"
   */
  function actualizarDialogoVolt(texto, expresion, reaccion, detalle) {
    var dialogo = document.getElementById('volt-dialogo');
    var voltJuego = document.getElementById('volt-juego');
    var btnLeerMas = document.getElementById('btn-volt-leer-mas');
    var globo = dialogo ? dialogo.closest('.volt-globo') : null;

    if (dialogo && texto !== undefined) {
      dialogo.textContent = texto;
    }
    if (voltJuego && expresion) {
      actualizarVolt(voltJuego, expresion);
    }

    if (voltJuego) {
      if (timerReaccionVolt) {
        global.clearTimeout(timerReaccionVolt);
        timerReaccionVolt = null;
      }
      voltJuego.classList.remove('volt-reaccion-acierto', 'volt-reaccion-error');
      if (reaccion === 'acierto' || reaccion === 'error') {
        void voltJuego.offsetWidth;
        voltJuego.classList.add('volt-reaccion-' + reaccion);
        timerReaccionVolt = global.setTimeout(function () {
          voltJuego.classList.remove('volt-reaccion-acierto', 'volt-reaccion-error');
          timerReaccionVolt = null;
        }, 900);
      }
    }

    if (globo) {
      globo.classList.remove('is-expandido');
    }
    var detalleEl = document.getElementById('volt-detalle');
    if (detalleEl) {
      detalleEl.textContent = detalle || '';
      detalleEl.hidden = true;
    }
    if (btnLeerMas) {
      btnLeerMas.hidden = !detalle;
      btnLeerMas.textContent = 'Saber más';
      btnLeerMas.setAttribute('aria-expanded', 'false');
    }
  }

  function inicializarGlobos() {
    if (globosInicializados) {
      return;
    }
    var btnLeerMas = document.getElementById('btn-volt-leer-mas');
    var dialogo = document.getElementById('volt-dialogo');
    if (!btnLeerMas || !dialogo) {
      return;
    }
    globosInicializados = true;
    btnLeerMas.addEventListener('click', function () {
      var detalleEl = document.getElementById('volt-detalle');
      var globo = dialogo.closest('.volt-globo');
      var expandido = btnLeerMas.getAttribute('aria-expanded') !== 'true';
      if (detalleEl) {
        detalleEl.hidden = !expandido;
      }
      if (globo) {
        globo.classList.toggle('is-expandido', expandido);
      }
      btnLeerMas.textContent = expandido ? 'Ver menos' : 'Saber más';
      btnLeerMas.setAttribute('aria-expanded', expandido ? 'true' : 'false');
    });

    var btnFeedbackMas = document.getElementById('btn-feedback-mas');
    if (btnFeedbackMas) {
      btnFeedbackMas.addEventListener('click', function () {
        var detalleFb = document.getElementById('feedback-detalle');
        var abrir = btnFeedbackMas.getAttribute('aria-expanded') !== 'true';
        if (detalleFb) {
          detalleFb.hidden = !abrir;
        }
        btnFeedbackMas.textContent = abrir ? 'Ver menos' : 'Saber más';
        btnFeedbackMas.setAttribute('aria-expanded', abrir ? 'true' : 'false');
      });
    }
  }

  function actualizarIntentos(restantes) {
    var el = document.getElementById('desafio-intentos');
    if (!el) {
      return;
    }
    var n = typeof restantes === 'number' ? Math.max(0, Math.min(2, restantes)) : 2;
    el.innerHTML = '';
    var rayosWrap = crearElemento('span', {
      className: 'intentos-rayos',
      attrs: { 'aria-hidden': 'true' }
    });
    for (var i = 0; i < 2; i++) {
      var lleno = i < n;
      var item = crearElemento('span', {
        className: 'rayo-icono ' + (lleno ? 'is-lleno' : 'is-vacio')
      });
      var rayo = crearIconoSVG('rayo');
      rayo.setAttribute('class', 'intento-rayo ' + (lleno ? 'is-lleno' : 'is-vacio'));
      rayo.setAttribute('fill', lleno ? 'currentColor' : 'none');
      item.appendChild(rayo);
      rayosWrap.appendChild(item);
    }
    el.appendChild(rayosWrap);
    el.appendChild(
      crearElemento('span', {
        className: 'sr-only',
        text: 'Intentos restantes: ' + n
      })
    );
  }

  /* ---------------- Pista en 2 niveles ---------------- */

  function crearLamparaSVG() {
    var svg = svgEl('svg', {
      viewBox: '0 0 24 24',
      width: '26',
      height: '26',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
      focusable: 'false'
    });
    svg.appendChild(svgEl('path', { d: 'M9 18h6M10 21h4' }));
    svg.appendChild(svgEl('path', { d: 'M12 3a6 6 0 0 0-3.6 10.8c.8.6 1.1 1.3 1.1 2.2h5c0-.9.3-1.6 1.1-2.2A6 6 0 0 0 12 3z' }));
    return svg;
  }

  function pintarBotonPista(btn, texto, costo) {
    btn.innerHTML = '';
    var lampara = crearElemento('span', { className: 'pista-lampara', attrs: { 'aria-hidden': 'true' } });
    lampara.appendChild(crearLamparaSVG());
    btn.appendChild(lampara);
    btn.appendChild(crearElemento('span', { className: 'pista-texto', text: texto }));
    if (costo) {
      btn.appendChild(crearElemento('span', { className: 'pista-costo', text: costo }));
    }
  }

  function ocultarPista() {
    var btn = document.getElementById('btn-pista');
    var caja = document.getElementById('caja-pista');
    if (btn) {
      btn.setAttribute('aria-expanded', 'false');
      btn.disabled = false;
      btn.classList.remove('is-sugerida');
      pintarBotonPista(btn, 'Pista', '−5 pts');
    }
    if (caja) {
      caja.innerHTML = '';
      caja.hidden = true;
    }
  }

  /**
   * Muestra la pista del nivel indicado (1: idea + imagen; 2: además la ayuda directa).
   * @param {number} nivel
   * @param {Object} desafio
   */
  function mostrarPista(nivel, desafio) {
    var btn = document.getElementById('btn-pista');
    var caja = document.getElementById('caja-pista');
    var hayNivel2 = Boolean(desafio && desafio.pista2);
    if (caja) {
      caja.innerHTML = '';
      var bloque1 = crearElemento('div', { className: 'pista-nivel pista-nivel-1' });
      var icono = crearElemento('span', { className: 'pista-icono', attrs: { 'aria-hidden': 'true' } });
      var svg = app.arte && desafio && desafio.pistaIcono ? app.arte.icono(desafio.pistaIcono) : null;
      if (svg) {
        icono.appendChild(svg);
        bloque1.appendChild(icono);
      }
      bloque1.appendChild(crearElemento('p', { className: 'pista-texto-caja', text: desafio.pista || '' }));
      caja.appendChild(bloque1);
      if (nivel >= 2 && hayNivel2) {
        var bloque2 = crearElemento('div', { className: 'pista-nivel pista-nivel-2' });
        var marca = crearElemento('span', { className: 'pista-marca', attrs: { 'aria-hidden': 'true' } });
        marca.appendChild(crearLamparaSVG());
        bloque2.appendChild(marca);
        bloque2.appendChild(
          crearElemento('p', { className: 'pista-texto-caja', text: 'Ayuda directa: ' + desafio.pista2.texto })
        );
        caja.appendChild(bloque2);
      }
      caja.hidden = false;
    }
    if (btn) {
      btn.setAttribute('aria-expanded', 'true');
      btn.classList.remove('is-sugerida');
      if (nivel < 2 && hayNivel2) {
        btn.disabled = false;
        pintarBotonPista(btn, 'Más ayuda', '−5 pts');
      } else {
        btn.disabled = true;
        pintarBotonPista(btn, 'Sin más pistas', '');
      }
    }
  }

  /** Tras el primer intento fallido: el botón de pista pulsa suavemente. */
  function sugerirPista() {
    var btn = document.getElementById('btn-pista');
    if (btn && !btn.disabled && !btn.hidden) {
      btn.classList.add('is-sugerida');
    }
  }

  function ocultarFeedback() {
    var panel = document.getElementById('feedback-panel');
    var icono = document.getElementById('feedback-icono');
    ['feedback-titulo', 'feedback-texto', 'feedback-sr', 'feedback-detalle'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.textContent = '';
      }
    });
    var detalle = document.getElementById('feedback-detalle');
    var btnMas = document.getElementById('btn-feedback-mas');
    if (detalle) {
      detalle.hidden = true;
    }
    if (btnMas) {
      btnMas.hidden = true;
      btnMas.textContent = 'Saber más';
      btnMas.setAttribute('aria-expanded', 'false');
    }
    if (panel) {
      panel.hidden = true;
      panel.classList.remove('is-acierto', 'is-error', 'is-reintento', 'feedback-pop');
    }
    if (icono) {
      icono.innerHTML = '';
    }
  }

  /**
   * Muestra el feedback: icono grande + título + 1 frase corta.
   * La explicación completa (opciones.texto) queda detrás de "Saber más"
   * y se anuncia completa en la región aria-live.
   * @param {{tipo:string, titulo:string, frase?:string, texto?:string}} opciones
   */
  function mostrarFeedback(opciones) {
    var panel = document.getElementById('feedback-panel');
    var icono = document.getElementById('feedback-icono');
    var titulo = document.getElementById('feedback-titulo');
    var frase = document.getElementById('feedback-texto');
    var sr = document.getElementById('feedback-sr');
    var detalle = document.getElementById('feedback-detalle');
    var btnMas = document.getElementById('btn-feedback-mas');

    if (!panel) {
      return;
    }

    panel.classList.remove('is-acierto', 'is-error', 'is-reintento', 'feedback-pop');
    if (opciones.tipo === 'acierto') {
      panel.classList.add('is-acierto');
    } else if (opciones.tipo === 'aviso' || opciones.tipo === 'reintento') {
      panel.classList.add('is-reintento');
    } else {
      panel.classList.add('is-error');
    }
    panel.hidden = false;

    if (icono) {
      icono.innerHTML = '';
      var circulo = crearElemento('span', { className: 'feedback-circulo' });
      circulo.appendChild(crearIconoSVG(opciones.tipo === 'acierto' ? 'check' : 'error'));
      icono.appendChild(circulo);
    }
    var textoCompleto = opciones.texto || '';
    var fraseCorta = opciones.frase || '';
    if (titulo) {
      titulo.textContent = opciones.titulo || '';
    }
    if (frase) {
      frase.textContent = fraseCorta;
      frase.hidden = !fraseCorta;
    }
    if (sr) {
      sr.textContent = textoCompleto;
    }
    if (detalle) {
      detalle.textContent = textoCompleto;
      detalle.hidden = true;
    }
    if (btnMas) {
      btnMas.hidden = !textoCompleto;
      btnMas.textContent = 'Saber más';
      btnMas.setAttribute('aria-expanded', 'false');
    }

    void panel.offsetWidth;
    panel.classList.add('feedback-pop');
  }

  function poblarModalAyuda(pasos) {
    var lista = document.getElementById('modal-pasos');
    if (!lista) {
      return;
    }
    lista.innerHTML = '';
    lista.classList.toggle('pasos-ilustrados', (pasos || []).some(function (p) {
      return Boolean(p.epigrafe);
    }));
    (pasos || []).forEach(function (item) {
      var li = crearElemento('li', { className: 'paso-item' });
      if (item.epigrafe) {
        // Ilustración + epígrafe corto visibles; la explicación completa para lectores de pantalla
        var figura = crearElemento('figure', { className: 'paso-figura' });
        var arte = app.arte && app.arte.ilustracion ? app.arte.ilustracion(item.ilustracion) : null;
        if (arte) {
          figura.appendChild(arte);
        }
        figura.appendChild(
          crearElemento('figcaption', {
            className: 'paso-epigrafe',
            text: item.epigrafe,
            attrs: { 'aria-hidden': 'true' }
          })
        );
        li.appendChild(figura);
        li.appendChild(
          crearElemento('span', {
            className: 'sr-only',
            text: item.titulo + ': ' + (item.descripcion || '')
          })
        );
      } else {
        li.appendChild(crearElemento('strong', { text: item.titulo + ': ' }));
        li.appendChild(document.createTextNode(item.descripcion || ''));
      }
      lista.appendChild(li);
    });
  }

  function obtenerFocablesModal(modal) {
    return Array.prototype.slice
      .call(
        modal.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      )
      .filter(function (el) {
        return !el.hidden && el.offsetParent !== null;
      });
  }

  function manejarTecladoModal(e) {
    if (!modalAbierto) {
      return;
    }
    var modal = document.getElementById('modal-como-jugar');
    if (!modal) {
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      cerrarModalAyuda();
      return;
    }
    if (e.key === 'Tab') {
      var focables = obtenerFocablesModal(modal);
      if (!focables.length) {
        return;
      }
      var primero = focables[0];
      var ultimo = focables[focables.length - 1];
      if (e.shiftKey && document.activeElement === primero) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primero.focus();
      }
    }
  }

  function abrirModalAyuda(elementoOrigen) {
    var modal = document.getElementById('modal-como-jugar');
    var btnCerrar = document.getElementById('btn-cerrar-modal');
    if (!modal) {
      return;
    }

    ultimoFocoAntesModal = elementoOrigen || document.activeElement;
    modalAbierto = true;
    modal.hidden = false;
    modal.classList.add('is-abierto');

    document.addEventListener('keydown', manejarTecladoModal);

    if (btnCerrar) {
      btnCerrar.focus();
    }
  }

  function cerrarModalAyuda() {
    var modal = document.getElementById('modal-como-jugar');
    if (!modal || !modalAbierto) {
      return;
    }

    modalAbierto = false;
    modal.classList.remove('is-abierto');
    modal.hidden = true;

    document.removeEventListener('keydown', manejarTecladoModal);

    if (ultimoFocoAntesModal && typeof ultimoFocoAntesModal.focus === 'function') {
      ultimoFocoAntesModal.focus();
    }
    ultimoFocoAntesModal = null;
  }

  function inicializarModal() {
    var modal = document.getElementById('modal-como-jugar');
    var btnCerrar = document.getElementById('btn-cerrar-modal');
    if (btnCerrar) {
      btnCerrar.addEventListener('click', function () {
        if (app.audio) {
          app.audio.reproducir('clic');
        }
        cerrarModalAyuda();
      });
    }
    if (modal) {
      modal.addEventListener('click', function (e) {
        if (e.target === modal) {
          cerrarModalAyuda();
        }
      });
    }
    inicializarGlobos();
  }

  function enfocarElemento(el) {
    if (!el || typeof el.focus !== 'function') {
      return;
    }
    try {
      el.focus({ preventScroll: false });
    } catch (e) {
      el.focus();
    }
  }

  app.ui = {
    crearElemento: crearElemento,
    crearVoltSVG: crearVoltSVG,
    actualizarVolt: actualizarVolt,
    crearIconoSVG: crearIconoSVG,
    crearHwIcono: crearHwIcono,
    marcarDescartada: marcarDescartada,
    crearFotoDispositivo: crearFotoDispositivo,
    actualizarBotonSonido: actualizarBotonSonido,
    actualizarHUD: actualizarHUD,
    mostrarVista: mostrarVista,
    actualizarDialogoVolt: actualizarDialogoVolt,
    inicializarGlobos: inicializarGlobos,
    actualizarIntentos: actualizarIntentos,
    ocultarPista: ocultarPista,
    sugerirPista: sugerirPista,
    mostrarPista: mostrarPista,
    ocultarFeedback: ocultarFeedback,
    mostrarFeedback: mostrarFeedback,
    poblarModalAyuda: poblarModalAyuda,
    abrirModalAyuda: abrirModalAyuda,
    cerrarModalAyuda: cerrarModalAyuda,
    inicializarModal: inicializarModal,
    enfocarElemento: enfocarElemento
  };
})(window);
