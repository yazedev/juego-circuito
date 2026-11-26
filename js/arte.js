(function (global) {
  'use strict';

  var app = (global.CircuitoApp = global.CircuitoApp || {});
  var SVG_NS = 'http://www.w3.org/2000/svg';

  var COLOR_ACENTO = 'var(--acento, #5CFFB0)';
  var COLOR_COBRE = 'var(--color-cobre, #C77B3A)';
  var COLOR_DORADO = 'var(--color-dorado, #E8B04A)';
  var COLOR_CORAL = 'var(--color-coral, #FF5C7A)';
  var COLOR_PLACA = 'var(--color-placa, #12372A)';
  var COLOR_VISOR = 'var(--color-superficie-oscura, #0A1B14)';
  var COLOR_BORDE_SUTIL = 'var(--color-borde-sutil, #275343)';

  function svgEl(tag, attrs, parent) {
    var el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] !== undefined && attrs[k] !== null) {
          el.setAttribute(k, String(attrs[k]));
        }
      });
    }
    if (parent) {
      parent.appendChild(el);
    }
    return el;
  }

  /**
   * Genera el SVG inline original del robot-chip Volt sin marco cuadrado externo.
   * Expresiones: feliz, pensando, celebrando, animo.
   * Alias heredados: neutra -> feliz, triste -> animo.
   * @param {'feliz'|'pensando'|'celebrando'|'animo'|'neutra'|'triste'} [expresion='feliz']
   * @returns {SVGSVGElement}
   */
  function volt(expresion) {
    var alias = { neutra: 'feliz', triste: 'animo' };
    var validas = { feliz: true, pensando: true, celebrando: true, animo: true };
    var pedido = alias[expresion] || expresion;
    var modo = validas[pedido] ? pedido : 'feliz';

    var svg = svgEl('svg', {
      viewBox: '0 0 120 120',
      class: 'volt-svg volt-svg--' + modo,
      'aria-hidden': 'true',
      focusable: 'false'
    });

    var colorExpresion = COLOR_ACENTO;
    if (modo === 'pensando') {
      colorExpresion = COLOR_DORADO;
    } else if (modo === 'animo') {
      colorExpresion = COLOR_DORADO;
    }

    // Brazos (solo en celebrando y ánimo), detrás del cuerpo
    if (modo === 'celebrando') {
      var brazos = svgEl('g', { class: 'volt-brazos' }, svg);
      svgEl('path', { d: 'M26 62 Q14 52 12 34', fill: 'none', stroke: COLOR_COBRE, 'stroke-width': 5, 'stroke-linecap': 'round' }, brazos);
      svgEl('path', { d: 'M94 62 Q106 52 108 34', fill: 'none', stroke: COLOR_COBRE, 'stroke-width': 5, 'stroke-linecap': 'round' }, brazos);
      svgEl('circle', { cx: 12, cy: 30, r: 6, fill: colorExpresion }, brazos);
      svgEl('circle', { cx: 108, cy: 30, r: 6, fill: colorExpresion }, brazos);
    } else if (modo === 'animo') {
      var brazo = svgEl('g', { class: 'volt-brazos' }, svg);
      svgEl('path', { d: 'M94 72 Q108 70 108 54', fill: 'none', stroke: COLOR_COBRE, 'stroke-width': 5, 'stroke-linecap': 'round' }, brazo);
      svgEl('rect', { x: 100, y: 42, width: 15, height: 13, rx: 4, fill: colorExpresion }, brazo);
      svgEl('path', { d: 'M104 42 V31', fill: 'none', stroke: colorExpresion, 'stroke-width': 5.5, 'stroke-linecap': 'round' }, brazo);
    }

    // Pines de cobre laterales e inferiores (sin caja externa)
    var grupoPines = svgEl('g', { class: 'volt-pines' }, svg);
    var pines = [
      { x: 10, y: 45, w: 14, h: 6 },
      { x: 10, y: 60, w: 14, h: 6 },
      { x: 10, y: 75, w: 14, h: 6 },
      { x: 96, y: 45, w: 14, h: 6 },
      { x: 96, y: 60, w: 14, h: 6 },
      { x: 96, y: 75, w: 14, h: 6 },
      { x: 40, y: 95, w: 6, h: 14 },
      { x: 57, y: 95, w: 6, h: 14 },
      { x: 74, y: 95, w: 6, h: 14 }
    ];
    pines.forEach(function (p) {
      svgEl(
        'rect',
        {
          x: p.x,
          y: p.y,
          width: p.w,
          height: p.h,
          rx: 2.5,
          fill: COLOR_COBRE
        },
        grupoPines
      );
    });

    // Antena condensadora superior (.volt-antena)
    var grupoAntena = svgEl('g', { class: 'volt-antena' }, svg);
    svgEl(
      'rect',
      {
        x: 52,
        y: 26,
        width: 16,
        height: 6,
        rx: 2,
        fill: COLOR_COBRE
      },
      grupoAntena
    );
    svgEl(
      'line',
      {
        x1: 60,
        y1: 26,
        x2: 60,
        y2: 14,
        stroke: COLOR_COBRE,
        'stroke-width': 3.5,
        'stroke-linecap': 'round'
      },
      grupoAntena
    );
    svgEl(
      'circle',
      {
        cx: 60,
        cy: 11,
        r: 5.2,
        fill: colorExpresion,
        stroke: COLOR_DORADO,
        'stroke-width': 1.5
      },
      grupoAntena
    );

    // Cuerpo redondeado del chip con muesca superior izquierda
    svgEl(
      'path',
      {
        d: 'M34 30 H84 A12 12 0 0 1 96 42 V84 A12 12 0 0 1 84 96 H36 A12 12 0 0 1 24 84 V40 Z',
        fill: COLOR_PLACA,
        stroke: colorExpresion,
        'stroke-width': 3,
        'stroke-linejoin': 'round'
      },
      svg
    );

    // Remaches de cobre en el encapsulado
    [
      { cx: 88, cy: 38 },
      { cx: 32, cy: 88 },
      { cx: 88, cy: 88 }
    ].forEach(function (pt) {
      svgEl('circle', { cx: pt.cx, cy: pt.cy, r: 2, fill: COLOR_COBRE }, svg);
    });

    // Visor oscuro interno
    svgEl(
      'rect',
      {
        x: 32,
        y: 41,
        width: 56,
        height: 43,
        rx: 10,
        fill: COLOR_VISOR,
        stroke: COLOR_BORDE_SUTIL,
        'stroke-width': 2
      },
      svg
    );

    // Reflejo sutil del visor
    svgEl(
      'path',
      {
        d: 'M38 46 H50',
        stroke: colorExpresion,
        'stroke-width': 1.5,
        'stroke-linecap': 'round',
        opacity: '0.28'
      },
      svg
    );

    // Grupo de ojos para animación de parpadeo CSS (.volt-ojos)
    var grupoOjos = svgEl('g', { class: 'volt-ojos' }, svg);

    if (modo === 'feliz') {
      svgEl(
        'path',
        {
          d: 'M40 59 Q46.5 49 53 59',
          fill: 'none',
          stroke: colorExpresion,
          'stroke-width': 3.5,
          'stroke-linecap': 'round'
        },
        grupoOjos
      );
      svgEl(
        'path',
        {
          d: 'M67 59 Q73.5 49 80 59',
          fill: 'none',
          stroke: colorExpresion,
          'stroke-width': 3.5,
          'stroke-linecap': 'round'
        },
        grupoOjos
      );

      // Mejillas doradas + sonrisa abierta
      svgEl('circle', { cx: 39, cy: 66, r: 2.5, fill: COLOR_DORADO, opacity: '0.85' }, svg);
      svgEl('circle', { cx: 81, cy: 66, r: 2.5, fill: COLOR_DORADO, opacity: '0.85' }, svg);
      svgEl(
        'path',
        {
          d: 'M46 68 Q60 80 74 68',
          fill: 'none',
          stroke: colorExpresion,
          'stroke-width': 3.5,
          'stroke-linecap': 'round'
        },
        svg
      );

      // Destello energético (.volt-destello)
      var grupoDestello = svgEl('g', { class: 'volt-destello' }, svg);
      svgEl(
        'path',
        {
          d: 'M88 10 L90.5 16.5 L97 19 L90.5 21.5 L88 28 L85.5 21.5 L79 19 L85.5 16.5 Z',
          fill: COLOR_DORADO
        },
        grupoDestello
      );
      svgEl(
        'path',
        {
          d: 'M24 14 L25.5 18.5 L30 20 L25.5 21.5 L24 26 L22.5 21.5 L18 20 L22.5 18.5 Z',
          fill: COLOR_ACENTO
        },
        grupoDestello
      );
    } else if (modo === 'pensando') {
      svgEl('circle', { cx: 46, cy: 56, r: 5, fill: colorExpresion }, grupoOjos);
      svgEl('circle', { cx: 47.5, cy: 54.5, r: 1.5, fill: COLOR_VISOR }, grupoOjos);
      svgEl(
        'path',
        {
          d: 'M67 56 L79 53',
          fill: 'none',
          stroke: colorExpresion,
          'stroke-width': 3.5,
          'stroke-linecap': 'round'
        },
        grupoOjos
      );
      svgEl(
        'path',
        {
          d: 'M67 48 Q73 45 79 48',
          fill: 'none',
          stroke: COLOR_DORADO,
          'stroke-width': 2.2,
          'stroke-linecap': 'round'
        },
        svg
      );
      svgEl(
        'path',
        {
          d: 'M49 73 Q55 69 61 73 T71 72',
          fill: 'none',
          stroke: colorExpresion,
          'stroke-width': 3,
          'stroke-linecap': 'round'
        },
        svg
      );

      // Burbujas de pensamiento
      svgEl('circle', { cx: 82, cy: 21, r: 2.3, fill: COLOR_DORADO }, svg);
      svgEl('circle', { cx: 90, cy: 14, r: 3.4, fill: COLOR_DORADO }, svg);
    } else if (modo === 'celebrando') {
      // Ojos de estrella
      [46, 74].forEach(function (cx) {
        svgEl(
          'path',
          {
            d: 'M' + cx + ' 49 L' + (cx + 2.6) + ' 54.4 L' + (cx + 8) + ' 55.5 L' + (cx + 3.8) + ' 59.2 L' + (cx + 5) + ' 65 L' + cx + ' 62 L' + (cx - 5) + ' 65 L' + (cx - 3.8) + ' 59.2 L' + (cx - 8) + ' 55.5 L' + (cx - 2.6) + ' 54.4 Z',
            fill: COLOR_DORADO
          },
          grupoOjos
        );
      });
      // Boca abierta de festejo
      svgEl('path', { d: 'M47 69 H73 Q72 81 60 81 Q48 81 47 69 Z', fill: COLOR_VISOR, stroke: colorExpresion, 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);
      svgEl('path', { d: 'M53 76 Q60 79 67 76', fill: 'none', stroke: COLOR_CORAL, 'stroke-width': 2.5, 'stroke-linecap': 'round' }, svg);
      // Chispas alrededor
      var chispas = svgEl('g', { class: 'volt-destello' }, svg);
      svgEl('path', { d: 'M88 8 L90 13 L95 15 L90 17 L88 22 L86 17 L81 15 L86 13 Z', fill: COLOR_DORADO }, chispas);
      svgEl('path', { d: 'M30 6 L31.5 10 L35.5 11.5 L31.5 13 L30 17 L28.5 13 L24.5 11.5 L28.5 10 Z', fill: COLOR_ACENTO }, chispas);
      svgEl('circle', { cx: 100, cy: 92, r: 2.5, fill: COLOR_CORAL }, chispas);
      svgEl('circle', { cx: 18, cy: 96, r: 2.5, fill: COLOR_DORADO }, chispas);
    } else if (modo === 'animo') {
      // Mirada decidida: cejas firmes + ojos redondos
      svgEl('path', { d: 'M40 49 L52 51', fill: 'none', stroke: colorExpresion, 'stroke-width': 3, 'stroke-linecap': 'round' }, grupoOjos);
      svgEl('path', { d: 'M80 49 L68 51', fill: 'none', stroke: colorExpresion, 'stroke-width': 3, 'stroke-linecap': 'round' }, grupoOjos);
      svgEl('rect', { x: 42, y: 55, width: 9, height: 10, rx: 4.5, fill: colorExpresion }, grupoOjos);
      svgEl('rect', { x: 69, y: 55, width: 9, height: 10, rx: 4.5, fill: colorExpresion }, grupoOjos);
      // Sonrisa de confianza
      svgEl('path', { d: 'M48 72 Q60 79 72 72', fill: 'none', stroke: colorExpresion, 'stroke-width': 3.2, 'stroke-linecap': 'round' }, svg);
    }

    return svg;
  }

  var ICONOS_HW = {
    cpu: function (svg) {
      // Pines de cobre en los 4 lados
      svgEl(
        'path',
        {
          d: 'M18 5v6M24 5v6M30 5v6M18 37v6M24 37v6M30 37v6M5 18h6M5 24h6M5 30h6M37 18h6M37 24h6M37 30h6',
          stroke: COLOR_COBRE
        },
        svg
      );
      // Encapsulado del procesador
      svgEl('rect', { x: 11, y: 11, width: 26, height: 26, rx: 4, stroke: COLOR_ACENTO }, svg);
      // Núcleo interno
      svgEl('rect', { x: 18, y: 18, width: 12, height: 12, rx: 2, stroke: COLOR_COBRE }, svg);
      svgEl('path', { d: 'M24 21v6M21 24h6', stroke: COLOR_ACENTO }, svg);
    },

    ram: function (svg) {
      // Placa del módulo con muesca inferior
      svgEl(
        'path',
        {
          d: 'M6 15h36v16H27l-3-3-3 3H6V15z',
          stroke: COLOR_ACENTO
        },
        svg
      );
      // Chips de memoria
      svgEl('rect', { x: 10, y: 19, width: 6, height: 7, rx: 1, stroke: COLOR_COBRE }, svg);
      svgEl('rect', { x: 21, y: 19, width: 6, height: 7, rx: 1, stroke: COLOR_COBRE }, svg);
      svgEl('rect', { x: 32, y: 19, width: 6, height: 7, rx: 1, stroke: COLOR_COBRE }, svg);
      // Contactos inferiores
      svgEl('path', { d: 'M10 31v4M14 31v4M18 31v4M30 31v4M34 31v4M38 31v4', stroke: COLOR_COBRE }, svg);
    },

    ssd: function (svg) {
      svgEl('rect', { x: 9, y: 8, width: 30, height: 32, rx: 4, stroke: COLOR_ACENTO }, svg);
      svgEl('rect', { x: 15, y: 13, width: 18, height: 11, rx: 2, stroke: COLOR_COBRE }, svg);
      // Rayo / flujo de lectura rápida y conector inferior
      svgEl('path', { d: 'M25 28l-4 5h6l-3 5', stroke: COLOR_ACENTO }, svg);
      svgEl('path', { d: 'M15 36h4M29 36h4', stroke: COLOR_COBRE }, svg);
    },

    fuente: function (svg) {
      svgEl('rect', { x: 6, y: 11, width: 36, height: 26, rx: 4, stroke: COLOR_ACENTO }, svg);
      // Rejilla del ventilador de la fuente
      svgEl('circle', { cx: 18, cy: 24, r: 7.5, stroke: COLOR_COBRE }, svg);
      svgEl('circle', { cx: 18, cy: 24, r: 2, stroke: COLOR_COBRE }, svg);
      svgEl('path', { d: 'M18 16.5v5.5M18 26v5.5M10.5 24H16M20 24h5.5', stroke: COLOR_COBRE }, svg);
      // Rayo de energía eléctrica
      svgEl('path', { d: 'M33 17l-4 7h6l-4 7', stroke: COLOR_ACENTO }, svg);
    },

    placa: function (svg) {
      svgEl('rect', { x: 7, y: 7, width: 34, height: 34, rx: 4, stroke: COLOR_ACENTO }, svg);
      // Zócalo CPU
      svgEl('rect', { x: 12, y: 12, width: 12, height: 12, rx: 2, stroke: COLOR_COBRE }, svg);
      // Ranuras RAM y PCI
      svgEl('path', { d: 'M30 12v12M35 12v12', stroke: COLOR_COBRE }, svg);
      svgEl('path', { d: 'M12 31h14M12 35h10', stroke: COLOR_ACENTO }, svg);
      // Pila CMOS y pista
      svgEl('circle', { cx: 33, cy: 33, r: 3.5, stroke: COLOR_COBRE }, svg);
      svgEl('path', { d: 'M24 18h6M18 24v7', stroke: COLOR_COBRE }, svg);
    },

    teclado: function (svg) {
      svgEl('rect', { x: 5, y: 15, width: 38, height: 22, rx: 4, stroke: COLOR_ACENTO }, svg);
      // Cable USB superior
      svgEl('path', { d: 'M24 15v-4a3 3 0 0 1 3-3h7', stroke: COLOR_COBRE }, svg);
      // Filas de teclas y barra espaciadora
      svgEl(
        'path',
        {
          d: 'M10 21h4M18 21h4M26 21h4M34 21h4M10 26h4M18 26h4M26 26h4M34 26h4',
          stroke: COLOR_COBRE
        },
        svg
      );
      svgEl('path', { d: 'M15 31h18', stroke: COLOR_ACENTO }, svg);
    },

    microfono: function (svg) {
      // Cápsula
      svgEl('rect', { x: 18, y: 6, width: 12, height: 20, rx: 6, stroke: COLOR_ACENTO }, svg);
      svgEl('path', { d: 'M20 12h8M20 16h8', stroke: COLOR_COBRE }, svg);
      // Horquilla y pie de escritorio
      svgEl('path', { d: 'M13 18v3a11 11 0 0 0 22 0v-3', stroke: COLOR_COBRE }, svg);
      svgEl('path', { d: 'M24 32v9M16 41h16', stroke: COLOR_ACENTO }, svg);
    },

    monitor: function (svg) {
      svgEl('rect', { x: 6, y: 8, width: 36, height: 24, rx: 3, stroke: COLOR_ACENTO }, svg);
      // Señal de video en pantalla
      svgEl('path', { d: 'M12 22h5l3-6 4 9 3-5 3 2h6', stroke: COLOR_ACENTO }, svg);
      // Base y cuello
      svgEl('path', { d: 'M24 32v7M15 39h18', stroke: COLOR_COBRE }, svg);
    },

    parlantes: function (svg) {
      svgEl('rect', { x: 9, y: 7, width: 22, height: 34, rx: 4, stroke: COLOR_ACENTO }, svg);
      svgEl('circle', { cx: 20, cy: 14, r: 2.5, stroke: COLOR_COBRE }, svg);
      svgEl('circle', { cx: 20, cy: 28, r: 6.5, stroke: COLOR_COBRE }, svg);
      svgEl('circle', { cx: 20, cy: 28, r: 1.8, stroke: COLOR_ACENTO }, svg);
      // Ondas de sonido
      svgEl('path', { d: 'M35 18a8 8 0 0 1 0 12M39 14a13 13 0 0 1 0 20', stroke: COLOR_ACENTO }, svg);
    },

    pendrive: function (svg) {
      // Conector USB metálico
      svgEl('rect', { x: 17, y: 6, width: 14, height: 11, rx: 1.5, stroke: COLOR_COBRE }, svg);
      svgEl('path', { d: 'M21 10v2M27 10v2', stroke: COLOR_COBRE }, svg);
      // Cuerpo del pendrive
      svgEl('rect', { x: 14, y: 17, width: 20, height: 23, rx: 4, stroke: COLOR_ACENTO }, svg);
      svgEl('path', { d: 'M24 23v10', stroke: COLOR_COBRE }, svg);
      svgEl('circle', { cx: 24, cy: 23, r: 2, stroke: COLOR_ACENTO }, svg);
    },

    bios: function (svg) {
      // Chip EEPROM de firmware
      svgEl('rect', { x: 13, y: 9, width: 22, height: 30, rx: 3, stroke: COLOR_ACENTO }, svg);
      svgEl(
        'path',
        {
          d: 'M7 15h6M7 21h6M7 27h6M7 33h6M35 15h6M35 21h6M35 27h6M35 33h6',
          stroke: COLOR_COBRE
        },
        svg
      );
      // Símbolo de arranque / terminal POST (>_ )
      svgEl('path', { d: 'M18 19l5 4-5 4', stroke: COLOR_ACENTO }, svg);
      svgEl('path', { d: 'M25 27h5', stroke: COLOR_COBRE }, svg);
    },

    ventilador: function (svg) {
      svgEl('rect', { x: 7, y: 7, width: 34, height: 34, rx: 5, stroke: COLOR_ACENTO }, svg);
      svgEl('circle', { cx: 24, cy: 24, r: 11.5, stroke: COLOR_COBRE }, svg);
      svgEl('circle', { cx: 24, cy: 24, r: 3, stroke: COLOR_COBRE }, svg);
      // Aspas aerodinámicas
      svgEl(
        'path',
        {
          d: 'M24 21c0-4 3-7 6-7M27 24c4 0 7 3 7 6M24 27c0 4-3 7-6 7M21 24c-4 0-7-3-7-6',
          stroke: COLOR_ACENTO
        },
        svg
      );
    },

    red: function (svg) {
      // Conector de red RJ45 con cable
      svgEl('path', { d: 'M14 8h20v18h-4v4H18v-4h-4z', stroke: COLOR_ACENTO }, svg);
      svgEl('path', { d: 'M19 13v5M24 13v5M29 13v5', stroke: COLOR_COBRE }, svg);
      svgEl('path', { d: 'M24 30v4c0 4-3 6-7 6h-6', stroke: COLOR_COBRE }, svg);
    }
  };

  /**
   * Devuelve un ícono SVG inline bicolor (48x48, trazo 2.5px) para un nombre de hardware.
   * @param {string} nombre
   * @returns {SVGSVGElement|null}
   */
  function icono(nombre) {
    if (typeof nombre !== 'string' || !Object.prototype.hasOwnProperty.call(ICONOS_HW, nombre)) {
      return null;
    }

    var svg = svgEl('svg', {
      viewBox: '0 0 48 48',
      fill: 'none',
      'stroke-width': '2.5',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      class: 'hw-icono-svg hw-icono-svg--' + nombre,
      'aria-hidden': 'true',
      focusable: 'false'
    });

    ICONOS_HW[nombre](svg);
    return svg;
  }

  var REGLAS_TEXTO = [
    { clave: 'placa', patrones: [/\bplaca\s+madre\b/, /\bplaca\s+base\b/] },
    { clave: 'ventilador', patrones: [/\bventilador(es)?\b/, /\bdisipador(es)?\b/, /\bsobrecalentamiento\b/] },
    { clave: 'teclado', patrones: [/\bteclados?\b/] },
    { clave: 'microfono', patrones: [/\bmicrofonos?\b/] },
    { clave: 'parlantes', patrones: [/\bparlantes?\b/] },
    { clave: 'pendrive', patrones: [/\bpendrives?\b/] },
    { clave: 'fuente', patrones: [/\bfuentes?\b/, /\balimentacion\b/, /\belectricidad\b/, /\benchufes?\b/] },
    { clave: 'bios', patrones: [/\bbios\b/, /\buefi\b/, /\bpost\b/, /\bcargador\s+de\s+arranque\b/, /\barranque\b/] },
    { clave: 'ssd', patrones: [/\bssd\b/, /\bdiscos?\b/] },
    { clave: 'ram', patrones: [/\bram\b/] },
    { clave: 'cpu', patrones: [/\bcpu\b/, /\bprocesador(es)?\b/] },
    { clave: 'monitor', patrones: [/\bmonitor(es)?\b/, /\bvideo\b/, /\bimagen(es)?\b/] }
  ];

  /**
   * Busca una palabra clave de hardware en el texto normalizado y devuelve su ícono SVG o null.
   * @param {string} texto
   * @returns {SVGSVGElement|null}
   */
  function iconoParaTexto(texto) {
    if (typeof texto !== 'string' || !texto.trim()) {
      return null;
    }

    var normalizado = texto
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();

    for (var i = 0; i < REGLAS_TEXTO.length; i += 1) {
      var regla = REGLAS_TEXTO[i];
      for (var j = 0; j < regla.patrones.length; j += 1) {
        if (regla.patrones[j].test(normalizado)) {
          return icono(regla.clave);
        }
      }
    }

    return null;
  }

  /**
   * Genera la ilustración SVG de la placa madre NEXUS para hero/cierre.
   * Trazas (.nexus-traza), nodos (.nexus-nodo) y zócalo (.nexus-nucleo) arrancan apagados
   * y se iluminan mediante CSS (por ejemplo, con .nexus-encendiendo).
   * @returns {SVGSVGElement}
   */
  function hero() {
    var svg = svgEl('svg', {
      viewBox: '0 0 440 300',
      class: 'nexus-hero-svg',
      'aria-hidden': 'true',
      focusable: 'false'
    });

    // Base de la placa madre
    svgEl(
      'rect',
      {
        x: 20,
        y: 16,
        width: 400,
        height: 268,
        rx: 16,
        fill: COLOR_VISOR,
        stroke: COLOR_BORDE_SUTIL,
        'stroke-width': 2.5
      },
      svg
    );

    // Orificios de montaje en las 4 esquinas
    [
      { cx: 36, cy: 32 },
      { cx: 404, cy: 32 },
      { cx: 36, cy: 268 },
      { cx: 404, cy: 268 }
    ].forEach(function (h) {
      svgEl('circle', { cx: h.cx, cy: h.cy, r: 5, fill: COLOR_PLACA, stroke: COLOR_COBRE, 'stroke-width': 2 }, svg);
    });

    // Etiqueta técnica serigrafiada
    var etiqueta = svgEl(
      'text',
      {
        x: 38,
        y: 274,
        fill: COLOR_DORADO,
        'font-size': '10',
        'font-family': 'var(--font-mono, monospace)',
        opacity: '1'
      },
      svg
    );
    etiqueta.textContent = 'NEXUS-MB · REV 2.4';

    // Módulo VRM y capacitores de energía (izquierda)
    var grupoVrm = svgEl('g', { class: 'nexus-vrm' }, svg);
    svgEl(
      'rect',
      {
        x: 42,
        y: 66,
        width: 24,
        height: 98,
        rx: 4,
        fill: COLOR_PLACA,
        stroke: COLOR_COBRE,
        'stroke-width': 2
      },
      grupoVrm
    );
    [78, 96, 114, 132, 150].forEach(function (cy) {
      svgEl('circle', { cx: 78, cy: cy, r: 5, fill: COLOR_PLACA, stroke: COLOR_COBRE, 'stroke-width': 1.8 }, grupoVrm);
    });

    // Ranuras de memoria RAM (centro-derecha)
    var grupoRam = svgEl('g', { class: 'nexus-ram' }, svg);
    [252, 266, 280, 294].forEach(function (rx) {
      svgEl(
        'rect',
        {
          x: rx,
          y: 44,
          width: 8,
          height: 124,
          rx: 2,
          fill: COLOR_PLACA,
          stroke: COLOR_BORDE_SUTIL,
          'stroke-width': 1.8
        },
        grupoRam
      );
      svgEl('line', { x1: rx + 4, y1: 52, x2: rx + 4, y2: 160, stroke: COLOR_COBRE, 'stroke-width': 1.2 }, grupoRam);
    });

    // Ranuras PCI / PCIe (abajo izquierda)
    var grupoPci = svgEl('g', { class: 'nexus-pci' }, svg);
    [210, 236].forEach(function (py, idx) {
      var ancho = idx === 0 ? 156 : 124;
      svgEl(
        'rect',
        {
          x: 54,
          y: py,
          width: ancho,
          height: 12,
          rx: 2.5,
          fill: COLOR_PLACA,
          stroke: COLOR_BORDE_SUTIL,
          'stroke-width': 1.8
        },
        grupoPci
      );
      svgEl(
        'line',
        { x1: 62, y1: py + 6, x2: 54 + ancho - 8, y2: py + 6, stroke: COLOR_COBRE, 'stroke-width': 1.5 },
        grupoPci
      );
    });

    // Chip BIOS y ranura SSD M.2 (derecha)
    var grupoChips = svgEl('g', { class: 'nexus-perifericos' }, svg);
    svgEl(
      'rect',
      {
        x: 332,
        y: 56,
        width: 56,
        height: 44,
        rx: 5,
        fill: COLOR_PLACA,
        stroke: COLOR_COBRE,
        'stroke-width': 2
      },
      grupoChips
    );
    svgEl(
      'rect',
      {
        x: 326,
        y: 196,
        width: 72,
        height: 22,
        rx: 3,
        fill: COLOR_PLACA,
        stroke: COLOR_BORDE_SUTIL,
        'stroke-width': 1.8
      },
      grupoChips
    );
    // Conector de alimentación 24 pines
    svgEl(
      'rect',
      {
        x: 386,
        y: 112,
        width: 18,
        height: 66,
        rx: 3,
        fill: COLOR_PLACA,
        stroke: COLOR_COBRE,
        'stroke-width': 2
      },
      grupoChips
    );

    // Pistas de circuito (.nexus-traza) — apagadas por defecto, iluminables vía CSS
    var trazas = [
      'M 83 84 H 116',
      'M 83 138 H 116',
      'M 216 92 H 252',
      'M 216 116 H 252',
      'M 216 140 H 252',
      'M 150 174 V 192 H 120 V 210',
      'M 182 174 V 198 H 280 V 207 H 326',
      'M 302 78 H 332',
      'M 360 100 V 145 H 386',
      'M 360 178 V 196'
    ];
    var grupoTrazas = svgEl('g', { class: 'nexus-trazas' }, svg);
    trazas.forEach(function (d, idx) {
      svgEl(
        'path',
        {
          d: d,
          class: 'nexus-traza',
          'data-traza-hero': idx,
          fill: 'none',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round'
        },
        grupoTrazas
      );
    });

    // Zócalo central NEXUS (.nexus-nucleo)
    var grupoNucleo = svgEl('g', { class: 'nexus-nucleo' }, svg);
    svgEl(
      'rect',
      {
        x: 116,
        y: 64,
        width: 100,
        height: 110,
        rx: 10,
        class: 'nexus-nucleo-marco'
      },
      grupoNucleo
    );
    svgEl(
      'rect',
      {
        x: 130,
        y: 78,
        width: 72,
        height: 82,
        rx: 6,
        class: 'nexus-nucleo-die'
      },
      grupoNucleo
    );
    svgEl(
      'path',
      {
        d: 'M152 106 L166 96 L180 106 V132 L166 142 L152 132 Z',
        class: 'nexus-nucleo-centro'
      },
      grupoNucleo
    );

    // Nodos de energía (.nexus-nodo) — apagados por defecto
    var nodos = [
      { cx: 83, cy: 84 },
      { cx: 83, cy: 138 },
      { cx: 116, cy: 84 },
      { cx: 116, cy: 138 },
      { cx: 252, cy: 92 },
      { cx: 252, cy: 116 },
      { cx: 252, cy: 140 },
      { cx: 120, cy: 210 },
      { cx: 326, cy: 207 },
      { cx: 332, cy: 78 },
      { cx: 386, cy: 145 },
      { cx: 360, cy: 196 }
    ];
    var grupoNodos = svgEl('g', { class: 'nexus-nodos' }, svg);
    nodos.forEach(function (n, idx) {
      svgEl(
        'circle',
        {
          cx: n.cx,
          cy: n.cy,
          r: 4,
          class: 'nexus-nodo',
          'data-nodo-hero': idx
        },
        grupoNodos
      );
    });

    return svg;
  }

  /**
   * Ilustraciones de "Cómo jugar" (120x80, decorativas: el texto va aparte).
   * @param {'zonas'|'pista'|'meta'} nombre
   * @returns {SVGSVGElement|null}
   */
  function ilustracion(nombre) {
    var svg = svgEl('svg', {
      viewBox: '0 0 120 80',
      fill: 'none',
      'stroke-width': '2.5',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      class: 'ilustracion-svg ilustracion-svg--' + nombre,
      'aria-hidden': 'true',
      focusable: 'false'
    });

    if (nombre === 'zonas') {
      // Dos zonas de placa con 4 nodos cada una, unidas por una traza
      svgEl('rect', { x: 6, y: 14, width: 46, height: 52, rx: 8, stroke: COLOR_ACENTO }, svg);
      svgEl('rect', { x: 68, y: 14, width: 46, height: 52, rx: 8, stroke: COLOR_COBRE }, svg);
      svgEl('path', { d: 'M52 40h16', stroke: COLOR_DORADO }, svg);
      [[19, 29], [39, 29], [19, 51], [39, 51]].forEach(function (p) {
        svgEl('circle', { cx: p[0], cy: p[1], r: 5, stroke: COLOR_ACENTO, fill: COLOR_PLACA }, svg);
      });
      [[81, 29], [101, 29], [81, 51], [101, 51]].forEach(function (p) {
        svgEl('circle', { cx: p[0], cy: p[1], r: 5, stroke: COLOR_COBRE, fill: COLOR_PLACA }, svg);
      });
    } else if (nombre === 'pista') {
      // Lámpara encendida con rayos
      svgEl('path', { d: 'M60 14c-12 0-20 8-20 19 0 7 4 12 8 16v7h24v-7c4-4 8-9 8-16 0-11-8-19-20-19z', stroke: COLOR_DORADO, fill: COLOR_PLACA }, svg);
      svgEl('path', { d: 'M50 62h20M53 68h14', stroke: COLOR_COBRE }, svg);
      svgEl('path', { d: 'M55 38l5-7 5 7-5 7z', stroke: COLOR_ACENTO }, svg);
      svgEl('path', { d: 'M28 22l-8-5M92 22l8-5M26 38h-9M94 38h9', stroke: COLOR_DORADO }, svg);
    } else if (nombre === 'meta') {
      // 3 de 4 módulos listos + botón de encendido
      [14, 34, 54].forEach(function (x) {
        svgEl('rect', { x: x - 8, y: 30, width: 16, height: 16, rx: 4, stroke: COLOR_ACENTO, fill: COLOR_PLACA }, svg);
        svgEl('path', { d: 'M' + (x - 4) + ' 38l3 3 5-6', stroke: COLOR_ACENTO }, svg);
      });
      svgEl('rect', { x: 66, y: 30, width: 16, height: 16, rx: 4, stroke: COLOR_BORDE_SUTIL, fill: COLOR_VISOR }, svg);
      svgEl('circle', { cx: 103, cy: 38, r: 13, stroke: COLOR_DORADO }, svg);
      svgEl('path', { d: 'M103 30v8M97 33a9 9 0 1 0 12 0', stroke: COLOR_DORADO }, svg);
    } else if (nombre === 'entrada') {
      // Datos que ENTRAN a la computadora: flecha hacia el gabinete
      svgEl('rect', { x: 70, y: 12, width: 40, height: 56, rx: 6, stroke: COLOR_ACENTO, fill: COLOR_PLACA }, svg);
      svgEl('path', { d: 'M78 24h24M78 32h24', stroke: COLOR_COBRE }, svg);
      svgEl('circle', { cx: 90, cy: 54, r: 4, stroke: COLOR_ACENTO }, svg);
      svgEl('path', { d: 'M10 40h46M44 28l12 12-12 12', stroke: COLOR_DORADO, 'stroke-width': '4' }, svg);
    } else if (nombre === 'salida') {
      // Datos que SALEN hacia la persona: pantalla que emite ondas
      svgEl('rect', { x: 10, y: 12, width: 52, height: 38, rx: 5, stroke: COLOR_ACENTO, fill: COLOR_PLACA }, svg);
      svgEl('path', { d: 'M30 58h12M36 50v8', stroke: COLOR_COBRE }, svg);
      svgEl('path', { d: 'M20 24h20M20 32h30', stroke: COLOR_COBRE }, svg);
      svgEl('path', { d: 'M74 30c5 6 5 14 0 20M86 24c9 10 9 22 0 32M98 18c13 14 13 30 0 44', stroke: COLOR_DORADO, 'stroke-width': '4' }, svg);
    } else if (nombre === 'almacenamiento') {
      // Datos que se GUARDAN: caja con archivos y candado de cierre
      svgEl('path', { d: 'M24 30h72v38H24z', stroke: COLOR_ACENTO, fill: COLOR_PLACA }, svg);
      svgEl('path', { d: 'M18 20h84v10H18z', stroke: COLOR_ACENTO }, svg);
      svgEl('path', { d: 'M46 8h18l6 6v14H46z', stroke: COLOR_DORADO }, svg);
      svgEl('path', { d: 'M52 44h16v12H52zM55 44v-4a5 5 0 0 1 10 0v4', stroke: COLOR_DORADO }, svg);
    } else {
      return null;
    }
    return svg;
  }

  app.arte = {
    volt: volt,
    icono: icono,
    iconoParaTexto: iconoParaTexto,
    hero: hero,
    ilustracion: ilustracion
  };
})(window);
