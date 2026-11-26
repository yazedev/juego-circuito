# CIRCUITO: Misión Reinicio

Juego educativo web interactivo sobre **hardware y funcionamiento básico de una computadora**, diseñado en español argentino (voseo) con HTML, CSS y JavaScript vanilla sin dependencias externas, sin bundlers y compatible con apertura directa offline (`file://`).

## Contexto pedagógico

- **Nombre:** CIRCUITO: Misión Reinicio
- **Tema:** Hardware y funcionamiento básico de una computadora
- **Nivel y grupo:** 3.º año de Secundaria · Informática
- **Objetivos de aprendizaje:**
  - Reconocer los componentes básicos de hardware y su función en la computadora.
  - Aplicar criterios simples de diagnóstico de fallas y secuencia de arranque.
- **Narrativa:** La PC **NEXUS** se apagó. El jugador ingresa a la placa madre guiado por **Volt** (personaje robot-chip original) y repara dos zonas (**Zona Núcleo** y **Zona Diagnóstico**) a través de 8 desafíos para reiniciarla, sin cronómetro ni presión de tiempo.

## Estructura de carpetas

```text
juego-circuito/
├── index.html
├── README.md
├── assets/
│   ├── fonts/
│   │   ├── SpaceGrotesk-Bold.woff2
│   │   ├── AtkinsonHyperlegible-Regular.woff2
│   │   ├── AtkinsonHyperlegible-Bold.woff2
│   │   └── JetBrainsMono-Medium.woff2
│   └── img/
│       ├── favicon.svg
│       ├── CREDITOS.md            ← fuente, autor y licencia de cada foto
│       └── dispositivos/          ← fotos reales (WebP ≤ 400 px, ≤ 60 KB)
│           ├── teclado.webp   ├── microfono.webp   ├── monitor.webp
│           ├── parlantes.webp ├── pendrive.webp    ├── ssd.webp
│           ├── cpu.webp       ├── ram.webp         ├── placa.webp
│           └── fuente.webp
├── css/
│   ├── tokens.css        ← variables y los 5 temas ([data-tema] sobre <html>)
│   ├── base.css
│   ├── componentes.css
│   ├── arte.css
│   ├── animaciones.css
│   ├── ajustes.css       ← panel de ajustes (temas y sonido)
│   ├── insignias.css     ← insignias, bandeja del HUD y ceremonia
│   └── certificado.css   ← pantalla final, certificado e impresión A4
├── data/
│   └── preguntas.js      ← contenido pedagógico + campos de presentación
└── js/
    ├── estado.js
    ├── audio.js          ← efectos y música generativa (WebAudio)
    ├── confeti.js
    ├── arte.js           ← Volt (4 expresiones), íconos e ilustraciones SVG
    ├── ui.js
    ├── insignias.js      ← insignias SVG, bandeja y caja misteriosa
    ├── certificado.js    ← galería, certificado y aprendizajes
    ├── temas.js          ← temas visuales
    ├── ajustes.js        ← panel de ajustes (engranaje del HUD)
    ├── desafios/
    │   ├── vf.js
    │   ├── opcion.js
    │   ├── conectar.js
    │   └── arrastrar.js
    └── main.js
```

No hay carpeta `assets/audio/`: toda la música y los efectos se generan en vivo con WebAudio, sin archivos ni licencias.

## Funciones

- **Menos texto, más imagen:** opciones con ícono + palabra clave, feedback con ícono grande y una frase corta, Volt con frases de hasta 12 palabras. La explicación completa queda detrás de **"Saber más"** y en las etiquetas para lectores de pantalla.
- **Fotos reales** de dispositivos en "Clasificar dispositivos", "Componente ↔ Función" y el desafío de la placa madre. Si una foto falta o no carga, se muestra un dibujo SVG del dispositivo.
- **Pistas en 2 niveles** (botón con lámpara): nivel 1 = idea con imagen (−5 pts); nivel 2 = ayuda directa en pantalla, como descartar opciones, ubicar un dispositivo, fijar el primer paso o resaltar una frase (−5 pts más, máximo −10). Tras el primer intento fallido, Volt sugiere usar una pista. El puntaje máximo (800) y la aprobación (3 de 4 por zona) no cambian.
- **Ceremonia al aprobar cada zona:** caja misteriosa → insignia ganada (con anuncio para lectores de pantalla) → "Siguiente fase". Si la zona no se aprueba, se reintenta con Volt en pose de ánimo.
- **Insignias** SVG originales (bronce, plata y oro) con brillo y una bandeja en el HUD.
- **Certificado digital** con nombre opcional (no se guarda), fecha, puntaje, insignias, sello dorado y firma de Volt. Botón **Imprimir / Guardar PDF** (A4 horizontal, legible en blanco y negro).
- **Temas:** Oscuro, Claro, Neón, Terminal retro y Alto contraste, todos con contraste AA. En la primera visita se respeta el tema del sistema.
- **Sonido:** apagado por defecto. Se activa con el botón "Activar sonido" del inicio o desde el panel de ajustes (volumen general, música y efectos). La música es relajada y generativa, y se pausa al ocultar la pestaña.

## Características técnicas y de accesibilidad

- **Cero dependencias en tiempo de ejecución:** scripts clásicos cargados con `<script defer>` y datos en `window.JUEGO_DATA`. Sin `type="module"`, sin `fetch()` local, sin CDNs ni fuentes externas, sin analytics ni datos personales. Funciona con doble clic en `index.html` (`file://`) y sin internet.
- **Persistencia mínima:** solo el tema y los volúmenes, en `localStorage` dentro de `try/catch`. El nombre del certificado nunca se guarda.
- **Accesibilidad:** contraste WCAG AA (≥ 4,5:1) en los 5 temas, texto base ≥ 18 px, foco visible, regiones `aria-live`, estados con ícono + texto (nunca solo color), objetivos táctiles ≥ 44 px y soporte de mouse, toque y teclado.
- **Movimiento responsable:** con `prefers-reduced-motion` las animaciones se reemplazan por fundidos simples y el confeti no se muestra.

## Cómo publicar en línea (sitio estático)

La carpeta `juego-circuito/` es 100% estática y no requiere pasos de compilación (*build*).

### Opción 1: GitHub Pages
1. Subí el contenido de `juego-circuito/` (con `index.html` en la raíz del repositorio o dentro de una carpeta `/docs` o `/juego-circuito`).
2. En GitHub, abrí **Settings → Pages**.
3. En **Source**, elegí **Deploy from a branch**, seleccioná la rama `main` y la carpeta correspondiente (`/` o `/docs`).
4. Guardá los cambios; en pocos minutos el juego quedará publicado en `https://<tu-usuario>.github.io/<tu-repositorio>/`.

### Opción 2: Cloudflare Pages
1. Ingresá al panel de Cloudflare → **Workers & Pages → Create → Pages**.
2. Conectá tu repositorio o usá **Direct Upload** subiendo directamente la carpeta `juego-circuito/` (o un `.zip` con su contenido).
3. Dejá el comando de build vacío (**Build command:** vacío) y configurá **Build output directory** apuntando a `juego-circuito` (o `/` si subiste directamente el contenido).
4. Hacé clic en **Save and Deploy**.

### Opción 3: Netlify
1. Ingresá a Netlify Drop (`app.netlify.com/drop`) o conectá el repositorio desde **Add new site**.
2. Si usás Drop, arrastrá directamente la carpeta `juego-circuito/` al navegador para desplegarla al instante.
3. Si conectás un repositorio Git, dejá **Build command** vacío y configurá **Publish directory** como `juego-circuito`.

## Plan B sin conexión (ZIP + doble clic)

1. Comprimí la carpeta `juego-circuito/` completa en un archivo `.zip` manteniendo intactas las subcarpetas `assets/`, `css/`, `data/` y `js/`.
2. En la computadora destino (incluso sin internet), descomprimí el `.zip`.
3. Hacé doble clic sobre `index.html` para abrirlo directamente en cualquier navegador moderno mediante el protocolo `file://`.
