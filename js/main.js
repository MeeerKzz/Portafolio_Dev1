/* =============================================================
   main.js — comportamiento del portafolio
   Kevin Doblas · Yenifer Guevara · Cristian Rios · ITSE 2026
   Cada función hace UNA cosa; al final del archivo se llaman todas.
   ============================================================= */

// Enlace del repositorio en GitHub (se usa en las tarjetas y en el contacto)
const REPO = 'https://github.com/USUARIO-GITHUB/portafolio';

// ¿El usuario pidió menos movimiento en su sistema? Entonces no animamos.
const QUIETO = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


// 1) Menú hamburguesa: muestra u oculta el menú en celular
function iniciarMenu() {
  const boton = document.getElementById('btn-menu');   // el botón ☰
  const menu = document.getElementById('menu-movil');  // la lista de enlaces

  boton.addEventListener('click', () => {               // al hacer clic…
    const oculto = menu.classList.toggle('hidden');     // …quita o pone 'hidden'
    menu.classList.toggle('flex', !oculto);             // visible = en columna
    boton.textContent = oculto ? '☰ Menú' : '✕ Cerrar'; // cambia el texto
    boton.setAttribute('aria-expanded', String(!oculto));
  });

  // Al tocar un enlace, el menú se cierra solo
  menu.querySelectorAll('a').forEach((enlace) => {
    enlace.addEventListener('click', () => {
      menu.classList.add('hidden');
      menu.classList.remove('flex');
      boton.textContent = '☰ Menú';
      boton.setAttribute('aria-expanded', 'false');
    });
  });
}


// 2) Año automático en el footer
function ponerAnio() {
  document.getElementById('anio').textContent = new Date().getFullYear();
}


// 3) Modo claro / oscuro que se recuerda al recargar la página
function iniciarTema() {
  const boton = document.getElementById('btn-tema');
  const texto = boton.querySelector('.tema-texto');
  let guardado = null;
  try { guardado = localStorage.getItem('tema-pliego'); } catch (e) { /* sin almacenamiento */ }

  function aplicar(tema) {
    document.documentElement.classList.toggle('oscuro', tema === 'oscuro');
    texto.textContent = tema === 'oscuro' ? 'Claro' : 'Oscuro';  // dice a qué modo cambias
  }
  aplicar(guardado || 'claro');

  boton.addEventListener('click', () => {
    const nuevo = document.documentElement.classList.contains('oscuro') ? 'claro' : 'oscuro';
    aplicar(nuevo);
    try { localStorage.setItem('tema-pliego', nuevo); } catch (e) { /* sin almacenamiento */ }
  });
}


// 4) Filtro de evidencias por unidad
function iniciarFiltro() {
  const botones = document.querySelectorAll('#filtros .filtro');
  const grupos = document.querySelectorAll('.grupo-unidad');

  function filtrar(valor) {
    grupos.forEach((grupo) => {
      // Si el filtro es "todas" o coincide con la unidad, se muestra
      const mostrar = valor === 'todas' || grupo.dataset.unidad === valor;
      grupo.classList.toggle('hidden', !mostrar);
      if (mostrar) grupo.querySelectorAll('.aparecer').forEach((el) => el.classList.add('visible'));
    });
    botones.forEach((b) => {
      const activo = b.dataset.filtro === valor;
      b.classList.toggle('bg-tinta', activo);
      b.classList.toggle('text-papel', activo);
      b.setAttribute('aria-pressed', String(activo));
    });
  }

  botones.forEach((b) => b.addEventListener('click', () => filtrar(b.dataset.filtro)));
  filtrar('todas');
}


// 5) Parte los títulos en palabras para revelarlas una por una
function partirTextos() {
  document.querySelectorAll('[data-partir]').forEach((titulo) => {
    const palabras = titulo.textContent.trim().split(/\s+/);
    titulo.setAttribute('aria-label', titulo.textContent.trim());   // para lectores de pantalla
    titulo.innerHTML = '';
    palabras.forEach((p, i) => {
      const caja = document.createElement('span');
      caja.className = 'palabra';
      caja.setAttribute('aria-hidden', 'true');
      const dentro = document.createElement('span');
      dentro.textContent = p;
      dentro.style.transitionDelay = `${i * 70}ms`;   // cada palabra un poco después
      caja.appendChild(dentro);
      titulo.append(caja, ' ');
    });
  });
}


// 6) Animación de aparición al hacer scroll
function iniciarAparicion() {
  const elementos = document.querySelectorAll('.aparecer');
  if (!('IntersectionObserver' in window)) {
    elementos.forEach((el) => el.classList.add('visible'));
    return;
  }
  // El "observador" avisa cuando un elemento entra en la pantalla
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) {
        // Escalonado: los hermanos aparecen uno tras otro
        const hermanos = [...entrada.target.parentElement.children].filter((h) => h.classList.contains('aparecer'));
        const orden = Math.max(0, hermanos.indexOf(entrada.target));
        entrada.target.style.transitionDelay = `${Math.min(orden, 6) * 80}ms`;
        entrada.target.classList.add('visible');
        observador.unobserve(entrada.target);   // solo se anima una vez
      }
    });
  }, { threshold: 0.12 });
  elementos.forEach((el) => observador.observe(el));
}


// 7) Telón de entrada y nombres del inicio que suben línea por línea
function iniciarIntro() {
  const telon = document.getElementById('telon');
  const lineas = document.querySelectorAll('.linea-h1 > span');
  if (QUIETO) { telon.remove(); return; }

  lineas.forEach((l, i) => {
    l.style.transform = 'translateY(105%)';
    l.style.transition = `transform 1.1s cubic-bezier(.16,1,.3,1) ${0.45 + i * 0.12}s`;
  });
  setTimeout(() => {
    telon.classList.add('fuera');                       // el telón sube
    lineas.forEach((l) => { l.style.transform = 'none'; });
    setTimeout(() => telon.remove(), 1100);
  }, 550);
}


// 8) Efecto "máquina de escribir" en la frase del inicio
function iniciarEscritura() {
  const frase = document.getElementById('frase');
  const textos = [
    'De PSeInt a C++, paso a paso.',
    'Primero pensamos el algoritmo, después lo programamos.',
    'Nueve evidencias, un mismo camino: aprender a programar.'
  ];
  let i = 0;        // qué texto se está escribiendo
  let letra = 0;    // cuántas letras se ven
  let borrando = false;

  function paso() {
    const texto = textos[i];
    letra += borrando ? -1 : 1;
    frase.textContent = texto.slice(0, letra);

    let espera = borrando ? 28 : 55;
    if (!borrando && letra === texto.length) { borrando = true; espera = 2400; }
    else if (borrando && letra === 0) { borrando = false; i = (i + 1) % textos.length; espera = 400; }
    setTimeout(paso, espera);
  }
  if (!QUIETO) setTimeout(paso, 2600);
}


// 9) Números que cuentan desde 0 cuando aparecen
function iniciarContadores() {
  const numeros = document.querySelectorAll('[data-contar]');
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (!entrada.isIntersecting) return;
      const el = entrada.target;
      const meta = Number(el.dataset.contar);
      const inicio = performance.now();
      const duracion = 1400;
      function cuadro(ahora) {
        const t = Math.min(1, (ahora - inicio) / duracion);
        const suave = 1 - Math.pow(1 - t, 3);                     // frena al final
        el.textContent = String(Math.round(meta * suave)).padStart(2, '0');
        if (t < 1) requestAnimationFrame(cuadro);
      }
      if (QUIETO) el.textContent = String(meta).padStart(2, '0'); else requestAnimationFrame(cuadro);
      observador.unobserve(el);
    });
  }, { threshold: 0.6 });
  numeros.forEach((n) => observador.observe(n));
}


// 10) Barra de progreso, sección actual, enlace activo y botón "volver arriba"
function iniciarScroll() {
  const barra = document.getElementById('progreso');
  const arriba = document.getElementById('btn-arriba');
  const indicador = document.getElementById('indicador');
  const enlaces = document.querySelectorAll('#menu-escritorio a');
  const secciones = [...document.querySelectorAll('main > section')];

  function actualizar() {
    const total = document.documentElement.scrollHeight - innerHeight;
    barra.style.transform = `scaleX(${total > 0 ? scrollY / total : 0})`;

    const mostrar = scrollY > 400;                       // más de 400 px
    arriba.classList.toggle('opacity-0', !mostrar);
    arriba.classList.toggle('translate-y-4', !mostrar);
    arriba.classList.toggle('pointer-events-none', !mostrar);

    // La sección activa es la última cuyo borde superior ya pasó el 40 % de la pantalla
    let actual = secciones[0];
    secciones.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) actual = s; });
    const n = String(secciones.indexOf(actual)).padStart(2, '0');
    indicador.textContent = `${n} / 07 — ${actual.dataset.nombre}`;
    enlaces.forEach((a) => {
      const activo = a.getAttribute('href') === '#' + actual.id;
      a.classList.toggle('text-cobalto', activo);
      a.classList.toggle('font-semibold', activo);
    });
  }
  addEventListener('scroll', actualizar, { passive: true });
  actualizar();
}


// 11) Movimiento con el scroll: parallax, sello que gira y franja de texto
function iniciarMovimiento() {
  const capas = document.querySelectorAll('[data-vel]');
  const sello = document.querySelector('.sello-giro');
  const franja = document.getElementById('marquesina');
  let x = 0, ultimoY = scrollY, velocidad = 0, sentido = 1;

  function cuadro() {
    // Velocidad del scroll: cuánto se movió desde el cuadro anterior
    const dy = scrollY - ultimoY;
    ultimoY = scrollY;
    if (dy !== 0) sentido = dy > 0 ? 1 : -1;
    velocidad += (Math.abs(dy) - velocidad) * 0.1;

    // Parallax: cada capa se mueve según su data-vel y su distancia al centro
    capas.forEach((capa) => {
      const r = capa.parentElement.getBoundingClientRect();
      const centro = r.top + r.height / 2 - innerHeight / 2;
      capa.style.transform = `translate3d(0, ${centro * Number(capa.dataset.vel)}px, 0)`;
    });

    // Sello circular: gira con el scroll
    if (sello) sello.style.transform = `rotate(${scrollY * 0.12}deg)`;

    // Franja: avanza siempre y acelera con el scroll; cambia de sentido al subir
    const mitad = franja.scrollWidth / 2;
    x -= (0.6 + velocidad * 0.35) * sentido;
    if (x <= -mitad) x += mitad;
    if (x > 0) x -= mitad;
    franja.style.transform = `translate3d(${x}px, 0, 0)`;

    requestAnimationFrame(cuadro);
  }
  if (!QUIETO) requestAnimationFrame(cuadro);
}


// 12) Línea de tiempo horizontal: en computadora, bajar = moverse de lado
function iniciarLineaTiempo() {
  const contenedor = document.getElementById('hilo');
  const pista = document.getElementById('pista');
  const avance = document.getElementById('avance-tiempo');
  const hitos = pista.querySelectorAll('.hito');
  const grande = window.matchMedia('(min-width: 1024px)');

  function medir() {
    if (!grande.matches || QUIETO) {                   // celular: lista vertical normal
      contenedor.style.height = '';
      pista.style.transform = '';
      hitos.forEach((h) => h.classList.add('activo'));
      return;
    }
    const extra = pista.scrollWidth - innerWidth;      // lo que sobra hacia la derecha
    contenedor.style.height = `${innerHeight + extra}px`;
    mover();
  }

  function mover() {
    if (!grande.matches || QUIETO) return;
    const extra = pista.scrollWidth - innerWidth;
    const r = contenedor.getBoundingClientRect();
    // p va de 0 (empieza la sección) a 1 (termina)
    const p = Math.min(1, Math.max(0, -r.top / (contenedor.offsetHeight - innerHeight)));
    pista.style.transform = `translate3d(${-p * extra}px, 0, 0)`;
    avance.style.transform = `scaleX(${p})`;
    // El año que pasa por la mitad de la pantalla se pinta de cobalto
    hitos.forEach((h) => {
      const c = h.getBoundingClientRect();
      h.classList.toggle('activo', c.left < innerWidth * 0.62 && c.right > innerWidth * 0.2);
    });
  }

  addEventListener('resize', medir);
  addEventListener('scroll', mover, { passive: true });
  grande.addEventListener('change', medir);
  medir();
}


// 13) Reflexión: las palabras se "entintan" a medida que bajas
function iniciarReflexion() {
  const bloque = document.getElementById('texto-reflexion');
  const parrafo = bloque.querySelector('p');
  const palabras = parrafo.textContent.trim().split(/\s+/);
  parrafo.innerHTML = palabras.map((p) => `<span class="pal">${p}</span>`).join(' ');
  const spans = parrafo.querySelectorAll('.pal');

  function actualizar() {
    const r = parrafo.getBoundingClientRect();
    // Empieza cuando el párrafo entra por abajo y termina cuando llega a la mitad
    const p = (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3);
    const cuantas = Math.round(Math.min(1, Math.max(0, p)) * spans.length);
    spans.forEach((s, i) => s.classList.toggle('tinta', i < cuantas));
  }
  if (QUIETO) { spans.forEach((s) => s.classList.add('tinta')); return; }
  addEventListener('scroll', actualizar, { passive: true });
  actualizar();
}


// 14) Cursor propio: un punto cobalto que crece sobre lo que se puede tocar
function iniciarCursor() {
  const cursor = document.getElementById('cursor');
  if (window.matchMedia('(pointer: coarse)').matches) return;
  let x = -100, y = -100, cx = -100, cy = -100;

  addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY;
    cursor.style.opacity = '1';
    cursor.classList.toggle('grande', !!e.target.closest('a, button, input, .linea.con-nota'));
  });
  document.addEventListener('pointerleave', () => { cursor.style.opacity = '0'; });

  function seguir() {
    cx += (x - cx) * 0.22;     // se acerca poco a poco: movimiento suave
    cy += (y - cy) * 0.22;
    cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
    requestAnimationFrame(seguir);
  }
  seguir();
}


/* =============================================================
   EXPLORADOR DE CÓDIGO
   Lee el HTML y el JavaScript REALES de esta página y los explica.
   ============================================================= */

// Quita la sangría sobrante de un bloque de texto
function quitarSangria(texto) {
  const lineas = texto.split('\n');
  const sangrias = lineas.slice(1).filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length);
  const minimo = sangrias.length ? Math.min(...sangrias) : 0;
  const ultima = lineas.length > 1 ? lineas[lineas.length - 1].match(/^ */)[0].length : 0;
  const quitar = Math.min(minimo, ultima);
  return [lineas[0], ...lineas.slice(1).map((l) => l.slice(quitar))].join('\n');
}

// Devuelve el HTML de un elemento tal como está en la página (sin lo que agrega JS)
function htmlDe(selector, maxLineas) {
  const copia = document.querySelector(selector).cloneNode(true);
  [copia, ...copia.querySelectorAll('*')].forEach((el) => {
    el.classList.remove('visible', 'inspeccionado', 'activo', 'grande');
    el.removeAttribute('style');
    if (el.getAttribute('class') === '') el.removeAttribute('class');
  });
  let lineas = quitarSangria(copia.outerHTML).split('\n');
  if (maxLineas && lineas.length > maxLineas) {
    lineas = [...lineas.slice(0, maxLineas - 1), '  …', lineas[lineas.length - 1]];
  }
  return lineas.join('\n');
}

// Arma el "esqueleto" de la página leyendo sus secciones
function esqueleto() {
  const secciones = [...document.querySelectorAll('main > section')].map((s) => {
    const titulo = s.querySelector('h1, h2');
    const etiqueta = titulo.tagName.toLowerCase();
    const texto = (titulo.getAttribute('aria-label') || titulo.innerText).replace(/\s+/g, ' ').trim();
    return `    <section id="${s.id}">\n      <${etiqueta}>${texto}</${etiqueta}> …\n    </section>`;
  });
  return [
    '<!DOCTYPE html>',
    '<html lang="es">',
    '<head>',
    '  <meta charset="UTF-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0">',
    `  <title>${document.title}</title>`,
    '  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>',
    '</head>',
    '<body>',
    '  <header id="encabezado"> … </header>',
    '  <main>',
    ...secciones,
    '  </main>',
    '  <footer> … </footer>',
    '  <script src="js/main.js"></script>',
    '</body>',
    '</html>'
  ].join('\n');
}

// Lista de fragmentos. Cada nota es [texto a buscar en la línea, explicación]
const FRAGMENTOS = [
  {
    titulo: 'Esqueleto de la página', archivo: 'index.html', tipo: 'html',
    codigo: () => esqueleto(),
    intro: 'Así se organiza toda la página. Cada bloque es una <section> con un id; el menú salta a ella con href="#id".',
    notas: [
      ['<!DOCTYPE html>', 'Le dice al navegador que es una página HTML5. Siempre va en la primera línea.'],
      ['<html lang="es">', 'Contenedor de toda la página. lang="es" indica que está en español (ayuda a Google y a los lectores de pantalla).'],
      ['name="viewport"', 'Obligatoria para que la página se adapte al ancho del celular.'],
      ['<title>', 'El texto de la pestaña del navegador.'],
      ['tailwindcss', 'Carga Tailwind CSS desde un CDN: nuestra única dependencia. Sin esta línea la página se vería como texto plano.'],
      ['<header', 'La barra fija de arriba con el logotipo, el menú y los botones.'],
      ['<main>', 'El contenido principal. Dentro están las 8 secciones en orden.'],
      ['<h1>', 'El ÚNICO h1 de la página: nuestros nombres. Las demás secciones usan h2.'],
      ['id="sobre-mi"', 'Cada sección tiene un id. El enlace <a href="#sobre-mi"> del menú salta hasta aquí.'],
      ['id="codigo"', 'Sección extra (esta misma): explica el código de la página.'],
      ['<footer>', 'Pie de página. El año lo escribe JavaScript.'],
      ['js/main.js', 'Conecta nuestro JavaScript. Va al final del body para que el HTML ya exista cuando el script lo busque.']
    ]
  },
  {
    titulo: 'Menú y botón ☰', archivo: 'index.html — <header>', tipo: 'html',
    codigo: () => htmlDe('#encabezado', 70),
    intro: 'El menú tiene dos versiones: una para computadora y otra para celular. Tailwind decide cuál se ve según el ancho de la pantalla.',
    notas: [
      ['<header id="encabezado"', 'fixed inset-x-0 top-0: la barra queda pegada arriba aunque hagas scroll. border-b dibuja la línea de abajo y z-50 la pone por encima de todo.'],
      ['<nav', 'flex + justify-between: logotipo a la izquierda y botones a la derecha. max-w-[1400px] mx-auto limita el ancho y lo centra.'],
      ['ancho', '"ancho" es una utilidad propia: usa la versión expandida de la fuente Archivo.'],
      ['id="indicador"', 'hidden lg:block: solo se ve en computadora. JavaScript cambia el texto con la sección en la que estás.'],
      ['id="menu-escritorio"', 'hidden md:flex: oculto en celular y visible desde 768 px. Así se hace el menú responsive.'],
      ['after:absolute', 'Las clases after: dibujan una línea debajo del enlace. Empieza en scale-x-0 (invisible) y hover:after:scale-x-100 la hace crecer al pasar el mouse.'],
      ['id="btn-tema"', 'Botón del modo claro/oscuro. JavaScript lo escucha con addEventListener.'],
      ['id="btn-menu"', 'El botón ☰. md:hidden lo oculta en computadora. aria-expanded le dice a los lectores de pantalla si el menú está abierto.'],
      ['id="progreso"', 'Barra de lectura: empieza en scale-x-0 y JavaScript la estira según cuánto has bajado.'],
      ['id="menu-movil"', 'El menú del celular ocupa toda la pantalla (fixed inset-x-0 bottom-0) y empieza con hidden. Al tocar ☰, JavaScript se la quita.']
    ]
  },
  {
    titulo: 'Una tarjeta de evidencia', archivo: 'index.html — #evidencias', tipo: 'html',
    codigo: () => htmlDe('#evidencias article'),
    intro: 'Todas las tarjetas siguen el mismo patrón: imagen, ficha (tipo y fecha), título, descripción, "Lo que aprendí" y el enlace que abre el PDF.',
    notas: [
      ['<article', 'article agrupa una pieza de contenido independiente. group permite que la imagen reaccione cuando el mouse pasa por TODA la tarjeta (group-hover:…). aparecer la anima al hacer scroll.'],
      ['destapar', '"destapar" es una clase propia: la imagen se descubre de abajo hacia arriba (clip-path) cuando la tarjeta aparece. aspect-[4/3] fija la proporción.'],
      ['<img', 'src apunta a la carpeta img/ y alt describe la imagen (para personas ciegas o si no carga). La imagen empieza en blanco y negro (grayscale); group-hover:grayscale-0 le devuelve el color y group-hover:scale-105 la agranda un 5 % al pasar el mouse.'],
      ['justify-between', 'La ficha: tipo de trabajo a la izquierda y fecha a la derecha, en letra mono pequeña, como en una revista.'],
      ['<h4', 'Título de la tarjeta en Archivo expandida (ancho) y negrita máxima (font-black).'],
      ['marcador', '"marcador" es una utilidad propia: un fondo lima que parece subrayado con resaltador.'],
      ['target="_blank"', 'Abre el PDF en otra pestaña. rel="noopener" es una medida de seguridad. hover:gap-4 separa la flecha al pasar el mouse.']
    ]
  },
  {
    titulo: 'Footer y año', archivo: 'index.html — <footer>', tipo: 'html',
    codigo: () => htmlDe('body > footer'),
    intro: 'El pie de página. El número del año no está escrito a mano: lo pone la función ponerAnio().',
    notas: [
      ['data-vel', 'data-vel es un dato propio: JavaScript lo lee para mover este texto gigante más lento que el scroll (parallax). text-[25vw] = 25 % del ancho de la pantalla.'],
      ['border-t', 'border-t dibuja la línea de arriba. md:flex-row pone los dos textos en fila desde tableta.'],
      ['id="anio"', 'JavaScript busca este id y cambia su contenido por el año actual.']
    ]
  },
  {
    titulo: 'Menú hamburguesa', archivo: 'js/main.js', tipo: 'js',
    codigo: () => iniciarMenu.toString(),
    intro: 'La conexión HTML ↔ JS: el HTML tiene id="btn-menu"; JavaScript lo busca con getElementById, escucha el clic y cambia una clase de Tailwind.',
    notas: [
      ['function iniciarMenu', 'Una función: un bloque de código con nombre que se ejecuta cuando la llamamos (como un SubProceso en PSeInt).'],
      ['getElementById(\'btn-menu\')', 'Busca en el HTML el elemento con id="btn-menu" y lo guarda en la constante boton.'],
      ['addEventListener(\'click\'', '"Escucha" el clic: cada vez que tocas ☰ se ejecuta lo que está dentro de las llaves.'],
      ['toggle(\'hidden\')', 'Si el menú tiene hidden se lo quita, y si no lo tiene se lo pone. Devuelve true si quedó oculto.'],
      ['oculto ?', 'Operador ternario: es un Si/SiNo en una línea. Si está oculto dice "☰ Menú"; si no, "✕ Cerrar".'],
      ['forEach', 'Recorre todos los enlaces del menú (como un ciclo Para) y a cada uno le pone un "escuchador" que cierra el menú.']
    ]
  },
  {
    titulo: 'Año automático', archivo: 'js/main.js', tipo: 'js',
    codigo: () => ponerAnio.toString(),
    intro: 'Una sola línea: busca el <span id="anio"> y escribe dentro el año de la fecha actual.',
    notas: [
      ['new Date()', 'Crea un objeto con la fecha y hora de este momento; getFullYear() saca solo el año. textContent cambia el texto del elemento.']
    ]
  },
  {
    titulo: 'Filtro por unidad', archivo: 'js/main.js', tipo: 'js',
    codigo: () => iniciarFiltro.toString(),
    intro: 'Cada botón tiene data-filtro y cada grupo tiene data-unidad. Si coinciden, el grupo se muestra; si no, se le pone hidden.',
    notas: [
      ['querySelectorAll', 'Busca TODOS los elementos que cumplen el selector y devuelve una lista (como un vector).'],
      ['function filtrar', 'Función interna que recibe el valor elegido ("todas", "1", "2"…).'],
      ['const mostrar', 'Condición con O (||): se muestra si el filtro es "todas" O si coincide con la unidad del grupo.'],
      ['toggle(\'hidden\', !mostrar)', 'Con un segundo valor, toggle pone la clase si es true y la quita si es false.'],
      ['bg-tinta', 'El botón elegido se pinta de tinta (fondo oscuro) con letra color papel.'],
      ['filtrar(\'todas\')', 'Al cargar la página se muestran todas las evidencias.']
    ]
  },
  {
    titulo: 'Modo claro / oscuro', archivo: 'js/main.js', tipo: 'js',
    codigo: () => iniciarTema.toString(),
    intro: 'Pone o quita la clase "oscuro" en <html>. El CSS cambia las variables de color (papel, tinta, cobalto) y toda la página cambia de golpe. localStorage lo recuerda.',
    notas: [
      ['localStorage.getItem', 'Lee lo que el navegador guardó la última vez. try/catch evita que la página falle si el navegador no permite guardar.'],
      ['function aplicar', 'Recibe "claro" u "oscuro", pone la clase en <html> y el texto correcto en el botón.'],
      ['contains(\'oscuro\')', 'Pregunta si <html> ya tiene la clase "oscuro" para decidir cuál es el tema nuevo.'],
      ['localStorage.setItem', 'Guarda el tema elegido para que se mantenga al recargar.']
    ]
  },
  {
    titulo: 'Aparecer al hacer scroll', archivo: 'js/main.js', tipo: 'js',
    codigo: () => iniciarAparicion.toString(),
    intro: 'Los elementos con la clase "aparecer" empiezan invisibles. Cuando entran en la pantalla, JavaScript les pone "visible" y el CSS los anima, uno detrás del otro.',
    notas: [
      ['IntersectionObserver', 'Un "observador" del navegador que avisa cuando un elemento entra o sale de la pantalla.'],
      ['isIntersecting', 'true cuando el elemento ya se ve.'],
      ['indexOf', 'Busca la posición del elemento entre sus hermanos (0, 1, 2…).'],
      ['transitionDelay', 'Retraso = posición × 80 ms: así las tarjetas aparecen en cascada y no todas a la vez.'],
      ['unobserve', 'Deja de observarlo: la animación ocurre una sola vez.'],
      ['threshold', '0.12 = se activa cuando se ve el 12 % del elemento.']
    ]
  },
  {
    titulo: 'Línea de tiempo horizontal', archivo: 'js/main.js', tipo: 'js',
    codigo: () => iniciarLineaTiempo.toString(),
    intro: 'En computadora la sección se queda fija (sticky) y, mientras bajas, la lista de años se desplaza hacia la izquierda. En celular es una lista normal.',
    notas: [
      ['matchMedia', 'Pregunta si la pantalla mide 1024 px o más: lo mismo que el prefijo lg: de Tailwind, pero en JavaScript.'],
      ['function medir', 'Calcula cuánto sobra a la derecha y le da a la sección esa altura extra: ese es el "camino" de scroll.'],
      ['const extra', 'Ancho total de la pista menos el ancho de la pantalla = cuánto hay que moverla.'],
      ['const p =', 'p es el avance de 0 a 1. Math.min y Math.max lo mantienen dentro de ese rango.'],
      ['translate3d', 'Mueve la pista hacia la izquierda: -p × extra píxeles.'],
      ['classList.toggle(\'activo\'', 'El año que pasa por el centro recibe la clase activo y el CSS lo pinta de cobalto.']
    ]
  },
  {
    titulo: 'Números que cuentan', archivo: 'js/main.js', tipo: 'js',
    codigo: () => iniciarContadores.toString(),
    intro: 'Los números del inicio (09, 02, 03) cuentan desde cero cuando aparecen en pantalla.',
    notas: [
      ['data-contar', 'Cada número tiene data-contar con su valor final, por ejemplo data-contar="9".'],
      ['performance.now()', 'La hora exacta en milisegundos: sirve para saber cuánto tiempo pasó desde que empezó la animación.'],
      ['Math.pow', 'Curva que frena al final (ease-out): el número sube rápido y llega suave a su valor.'],
      ['padStart', 'Rellena con ceros a la izquierda: 9 se muestra como "09".'],
      ['requestAnimationFrame', 'Pide al navegador dibujar el siguiente cuadro (unas 60 veces por segundo).']
    ]
  }
];

// Colorea el código (resaltado de sintaxis sencillo)
function colorear(linea, tipo) {
  const seguro = linea.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  if (tipo === 'html') {
    // Un solo recorrido: comentario, atributo="valor" o nombre de etiqueta
    return seguro.replace(/(&lt;!--.*?--&gt;)|([a-zA-Z-]+)=("[^"]*")|(&lt;\/?)([a-zA-Z0-9!]+)/g,
      (todo, com, atr, val, abre, etq) =>
        com ? `<span class="tk-com">${com}</span>` :
        atr ? `<span class="tk-atr">${atr}</span>=<span class="tk-txt">${val}</span>` :
        `${abre}<span class="tk-etq">${etq}</span>`);
  }
  // JavaScript: comentarios, textos, palabras clave y números
  const partes = seguro.split(/(\/\/.*$|'[^']*'|`[^`]*`)/);
  return partes.map((p) => {
    if (p.startsWith('//')) return `<span class="tk-com">${p}</span>`;
    if (/^['`]/.test(p)) return `<span class="tk-txt">${p}</span>`;
    return p
      .replace(/\b(function|const|let|return|if|else|for|of|new|true|false|null|try|catch)\b/g, '<span class="tk-pal">$1</span>')
      .replace(/\b(\d+(\.\d+)?)\b/g, '<span class="tk-num">$1</span>');
  }).join('');
}

function iniciarExplorador() {
  const lista = document.getElementById('lista-fragmentos');
  const vista = document.getElementById('codigo-vista');
  const nombre = document.getElementById('nombre-archivo');
  const nota = document.getElementById('nota-codigo');
  let textoActual = '';

  function mostrarNota(titulo, texto, numero) {
    nota.innerHTML = '';
    const h = document.createElement('p');
    h.className = 'font-mono text-[11px] uppercase';
    h.textContent = numero ? `(Línea ${numero})` : `(${titulo})`;
    const p = document.createElement('p');
    p.className = 'mt-1 text-lg leading-snug font-medium';
    p.textContent = texto;
    nota.append(h, p);
  }

  function abrir(indice) {
    const f = FRAGMENTOS[indice];
    textoActual = f.codigo();
    nombre.textContent = f.archivo;
    vista.innerHTML = '';
    const usadas = new Set();   // cada nota se marca solo una vez

    textoActual.split('\n').forEach((linea, n) => {
      const fila = document.createElement('div');
      fila.className = 'linea pr-4';
      fila.innerHTML = `<span class="n select-none pr-3 text-right text-[#121212]/35">${n + 1}</span><span class="whitespace-pre">${colorear(linea, f.tipo)}</span>`;
      // Todas las notas (aún no usadas) cuyo texto aparece en esta línea
      const indices = f.notas.map(([buscar], k) => (!usadas.has(k) && linea.includes(buscar) ? k : -1)).filter((k) => k >= 0);
      if (indices.length) {
        indices.forEach((k) => usadas.add(k));
        const explicacion = indices.map((k) => f.notas[k][1]).join(' ');
        fila.classList.add('con-nota');
        fila.tabIndex = 0;
        const elegir = () => {
          vista.querySelectorAll('.elegida').forEach((e) => e.classList.remove('elegida'));
          fila.classList.add('elegida');
          mostrarNota(f.titulo, explicacion, n + 1);
        };
        fila.addEventListener('click', elegir);
        fila.addEventListener('keydown', (e) => { if (e.key === 'Enter') elegir(); });
      }
      vista.appendChild(fila);
    });
    vista.scrollTop = 0;
    mostrarNota(f.titulo, f.intro);

    lista.querySelectorAll('button').forEach((b, k) => {
      const activo = k === indice;
      b.classList.toggle('bg-tinta', activo);
      b.classList.toggle('text-papel', activo);
      b.setAttribute('aria-selected', String(activo));
    });
  }

  // Un botón por fragmento, numerado como un índice
  FRAGMENTOS.forEach((f, k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.className = 'flex flex-none items-baseline gap-3 border border-tinta px-3 py-2 text-left text-sm transition-colors hover:bg-cobalto hover:text-[#eeeae1] lg:border-t-0';
    b.innerHTML = `<span class="font-mono text-[10px]">${String(k + 1).padStart(2, '0')} ${f.tipo.toUpperCase()}</span>`;
    b.append(f.titulo);
    b.addEventListener('click', () => abrir(k));
    lista.appendChild(b);
  });

  document.getElementById('btn-copiar').addEventListener('click', (e) => {
    navigator.clipboard?.writeText(textoActual).then(() => {
      e.target.textContent = '¡Copiado!';
      setTimeout(() => { e.target.textContent = 'Copiar'; }, 1500);
    });
  });
  abrir(0);
}


// Traduce una clase de Tailwind a palabras
function traducirClase(clase) {
  const COLORES = { papel: 'papel crema (fondo)', tinta: 'tinta (casi negro)', gris: 'gris (texto secundario)', linea: 'de las líneas finas', panel: 'de panel (crema más oscuro)', cobalto: 'azul cobalto', lima: 'verde lima', current: 'igual al color del texto', white: 'blanco', black: 'negro', transparent: 'transparente' };
  const PREFIJOS = { sm: 'desde 640 px', md: 'desde 768 px (tableta)', lg: 'desde 1024 px (laptop)', xl: 'desde 1280 px', hover: 'al pasar el mouse', focus: 'al enfocar con el teclado o clic', 'group-hover': 'cuando el mouse pasa por la tarjeta completa', after: 'en un pseudo-elemento después del contenido', dark: 'en modo oscuro del sistema' };
  const TAMANOS = { xs: 'muy pequeño', sm: 'pequeño', base: 'normal', lg: 'grande', xl: 'más grande', '2xl': 'muy grande', '3xl': 'enorme', '4xl': 'enorme', '5xl': 'gigante', '6xl': 'gigante', '7xl': 'gigante', '8xl': 'gigante', '9xl': 'gigante' };
  const LADOS = { '': 'en todos los lados', x: 'izquierda y derecha', y: 'arriba y abajo', t: 'arriba', b: 'abajo', l: 'izquierda', r: 'derecha' };
  const espacio = (v) => v === 'auto' ? 'automático' : /^\[/.test(v) ? v.slice(1, -1) : v === 'px' ? '1 px' : isNaN(v) ? v : `${v * 4} px`;
  const color = (v) => {
    const [nombre, opacidad] = v.split('/');
    const base = COLORES[nombre] || nombre.replace(/-/g, ' ');
    return base + (opacidad ? ` al ${opacidad} % de opacidad` : '');
  };

  const partes = clase.trim().split(':');
  const base = partes.pop();
  const condiciones = partes.map((p) => PREFIJOS[p] || p);
  const negativo = base.startsWith('-');
  const b = negativo ? base.slice(1) : base;
  let m;
  let texto =
    b === 'flex' ? 'Pone los elementos hijos en fila (flexbox)' :
    b === 'grid' ? 'Convierte el elemento en una cuadrícula' :
    b === 'hidden' ? 'Oculta el elemento (display: none)' :
    b === 'block' ? 'Muestra el elemento como bloque' :
    b === 'inline-flex' ? 'Fila flexible que se comporta como texto' :
    b === 'flex-row' ? 'Los elementos van en fila, uno al lado del otro' :
    b === 'flex-col' ? 'Los elementos van en columna, uno debajo del otro' :
    b === 'flex-wrap' ? 'Si no caben, los elementos bajan a otra línea' :
    b === 'flex-1' ? 'Ocupa todo el espacio libre de la fila' :
    b === 'flex-none' ? 'No se estira ni se encoge' :
    b === 'items-center' ? 'Centra verticalmente los elementos de la fila' :
    b === 'items-baseline' ? 'Alinea los elementos por la base del texto' :
    b === 'justify-between' ? 'Separa los elementos hacia los extremos' :
    b === 'justify-center' ? 'Centra horizontalmente los elementos' :
    b === 'place-items-center' ? 'Centra el contenido en ambos ejes' :
    b === 'transition' || b === 'transition-colors' || b === 'transition-transform' ? 'Anima suavemente los cambios' :
    b === 'object-cover' ? 'La imagen llena su caja y se recorta sin deformarse' :
    b === 'grayscale' ? 'Imagen en blanco y negro' :
    b === 'grayscale-0' ? 'Imagen a todo color' :
    b === 'border' ? 'Borde de 1 px' :
    b === 'fixed' ? 'Fija el elemento en la pantalla aunque hagas scroll' :
    b === 'sticky' ? 'Se pega al borde al hacer scroll' :
    b === 'relative' ? 'Posición relativa (sirve de referencia para hijos absolute)' :
    b === 'absolute' ? 'Posición absoluta respecto al padre relative' :
    b === 'uppercase' ? 'Texto en MAYÚSCULAS' :
    b === 'italic' ? 'Texto en cursiva' :
    b === 'text-center' ? 'Texto centrado' :
    b === 'overflow-hidden' ? 'Recorta lo que se sale de la caja' :
    b === 'truncate' ? 'Corta el texto largo con "…"' :
    b === 'pointer-events-none' ? 'Ignora el mouse (los clics pasan a través)' :
    b === 'break-all' ? 'Permite cortar palabras largas para que no se salgan' :
    b === 'group' ? 'Marca el elemento como grupo para usar group-hover en sus hijos' :
    b === 'ancho' ? 'Utilidad propia: letra Archivo expandida (más ancha)' :
    b === 'contorno' ? 'Utilidad propia: letra solo con borde, sin relleno' :
    b === 'marcador' ? 'Utilidad propia: fondo lima tipo resaltador' :
    b === 'aparecer' ? 'Clase propia: JavaScript la anima al hacer scroll' :
    b === 'destapar' ? 'Clase propia: la imagen se descubre de abajo hacia arriba' :
    (m = b.match(/^text-(xs|sm|base|lg|xl|\dxl)$/)) ? `Tamaño de letra ${TAMANOS[m[1]]}` :
    (m = b.match(/^text-\[(.+)\]$/)) ? `Tamaño de letra exacto: ${m[1]}` :
    (m = b.match(/^text-(.+)$/)) ? `Color de texto ${color(m[1])}` :
    (m = b.match(/^bg-(.+)$/)) ? `Fondo ${color(m[1])}` :
    (m = b.match(/^border-([lrtbxy])(-\d)?$/)) ? `Borde solo en un lado (${{ l: 'izquierdo', r: 'derecho', t: 'arriba', b: 'abajo', x: 'izquierda y derecha', y: 'arriba y abajo' }[m[1]]})` :
    (m = b.match(/^border-(\d)$/)) ? `Borde de ${m[1]} px` :
    (m = b.match(/^border-(.+)$/)) ? `Borde de color ${color(m[1])}` :
    (m = b.match(/^font-(black|extrabold|bold|semibold|medium|normal|light)$/)) ? `Letra ${{ black: 'con el máximo grosor', extrabold: 'extra negrita', bold: 'negrita', semibold: 'seminegrita', medium: 'media', normal: 'normal', light: 'delgada' }[m[1]]}` :
    (m = b.match(/^font-(sans|mono)$/)) ? `Fuente ${{ sans: 'Archivo (texto y títulos)', mono: 'IBM Plex Mono (etiquetas y código)' }[m[1]]}` :
    (m = b.match(/^p([xytblr]?)-(.+)$/)) ? `Relleno interno ${LADOS[m[1]]}: ${espacio(m[2])}` :
    (m = b.match(/^m([xytblr]?)-(.+)$/)) ? (m[1] === 'x' && m[2] === 'auto' ? 'Centra el elemento horizontalmente' : `Margen externo ${LADOS[m[1]]}: ${espacio(m[2])}`) :
    (m = b.match(/^gap-(.+)$/)) ? `Espacio entre elementos: ${espacio(m[1])}` :
    (m = b.match(/^grid-cols-(\d+)$/)) ? `Cuadrícula de ${m[1]} columna${m[1] > 1 ? 's' : ''}` :
    (m = b.match(/^col-span-(\d+)$/)) ? `Ocupa ${m[1]} columna${m[1] > 1 ? 's' : ''} de la cuadrícula` :
    (m = b.match(/^col-start-(\d+)$/)) ? `Empieza en la columna ${m[1]}` :
    (m = b.match(/^(max-w|min-h|w|h|size)-(.+)$/)) ? `${{ 'max-w': 'Ancho máximo', 'min-h': 'Alto mínimo', w: 'Ancho', h: 'Alto', size: 'Ancho y alto' }[m[1]]}: ${m[2] === 'full' ? '100 %' : m[2] === 'screen' ? 'toda la pantalla' : /^\d+$/.test(m[2]) ? espacio(m[2]) : m[2]}` :
    (m = b.match(/^rounded(-.+)?$/)) ? (m[1] === '-full' ? 'Esquinas totalmente redondas (círculo o píldora)' : 'Esquinas redondeadas') :
    (m = b.match(/^opacity-(\d+)$/)) ? `Opacidad del ${m[1]} %` :
    (m = b.match(/^scale-([xy])-(\d+)$/)) ? `Escala ${m[1] === 'x' ? 'horizontal' : 'vertical'} al ${m[2]} %${m[2] === '0' ? ' (invisible)' : ''}` :
    (m = b.match(/^(scale|translate-[xy]|rotate)-(.+)$/)) ? `${{ scale: 'Escala', 'translate-x': 'Desplaza en horizontal', 'translate-y': 'Desplaza en vertical', rotate: 'Gira' }[m[1]] || m[1]} ${negativo ? '(negativo) ' : ''}${m[1] === 'scale' ? m[2] + ' %' : m[1] === 'rotate' ? m[2].replace(/[\[\]]/g, '') : espacio(m[2])}` :
    (m = b.match(/^origin-(.+)$/)) ? `Punto de origen de la animación: ${m[1]}` :
    (m = b.match(/^duration-(\d+)$/)) ? `La animación dura ${m[1]} ms` :
    (m = b.match(/^z-(\d+|\[\d+\])$/)) ? `Capa ${m[1].replace(/[\[\]]/g, '')}: más alto = más adelante` :
    (m = b.match(/^aspect-(.+)$/)) ? `Proporción fija ${m[1].replace(/[\[\]]/g, '')}` :
    (m = b.match(/^tracking-(.+)$/)) ? 'Espacio entre letras' :
    (m = b.match(/^leading-(.+)$/)) ? 'Altura de línea (espacio entre renglones)' :
    (m = b.match(/^(top|left|right|bottom|inset(-[xy])?)-(.+)$/)) ? `Posición ${m[1]}: ${espacio(m[3])}` :
    null;

  if (!texto) return null;
  if (negativo && !/Desplaza|Gira/.test(texto)) texto += ' (en negativo)';
  return condiciones.length ? `${texto}, solo ${condiciones.join(' y ')}.` : texto + '.';
}

function iniciarTraductor() {
  const entrada = document.getElementById('entrada-clase');
  const salida = document.getElementById('salida-clase');
  function traducir() {
    const clases = entrada.value.trim().split(/\s+/).filter(Boolean);
    salida.innerHTML = '';
    clases.forEach((c) => {
      const p = document.createElement('p');
      const t = traducirClase(c);
      p.innerHTML = '<code class="marcador font-mono text-sm"></code> → ';
      p.firstChild.textContent = c;
      p.append(t || 'No la conozco todavía. Prueba con bg-cobalto, p-6, md:grid-cols-3…');
      salida.appendChild(p);
    });
  }
  entrada.addEventListener('input', traducir);
  traducir();
}


// Modo inspector: muestra la etiqueta y las clases de lo que señalas
function iniciarInspector() {
  const boton = document.getElementById('btn-inspector');
  const texto = boton.querySelector('.texto-inspector');
  const globo = document.getElementById('globo');
  let activo = false, actual = null;

  function apagar() {
    activo = false;
    actual?.classList.remove('inspeccionado');
    globo.classList.add('hidden');
    texto.textContent = 'Activar inspector';
    boton.setAttribute('aria-pressed', 'false');
  }

  function senalar(e) {
    if (!activo || boton.contains(e.target) || globo.contains(e.target)) return;
    actual?.classList.remove('inspeccionado');
    actual = e.target;
    actual.classList.add('inspeccionado');
    const clases = [...actual.classList].filter((c) => !['inspeccionado', 'visible', 'activo', 'grande'].includes(c));
    globo.innerHTML = '';
    const cab = document.createElement('p');
    cab.className = 'mb-2 border-b border-[#121212] pb-1 text-sm font-semibold';
    cab.textContent = `<${actual.tagName.toLowerCase()}>${actual.id ? ' #' + actual.id : ''}`;
    globo.appendChild(cab);
    const ul = document.createElement('ul');
    ul.className = 'space-y-1';
    clases.slice(0, 5).forEach((c) => {
      const li = document.createElement('li');
      li.innerHTML = '<span class="text-[#2337ff]"></span> <span class="opacity-70"></span>';
      li.children[0].textContent = c;
      li.children[1].textContent = traducirClase(c) || '';
      ul.appendChild(li);
    });
    globo.appendChild(ul);
    if (clases.length > 5 || !clases.length) {
      const extra = document.createElement('p');
      extra.className = 'mt-1 opacity-60';
      extra.textContent = clases.length ? `+ ${clases.length - 5} clases más` : 'Sin clases de Tailwind';
      globo.appendChild(extra);
    }
    globo.classList.remove('hidden');
    const x = Math.min(e.clientX + 18, innerWidth - globo.offsetWidth - 12);
    const y = Math.min(e.clientY + 18, innerHeight - globo.offsetHeight - 12);
    globo.style.left = Math.max(8, x) + 'px';
    globo.style.top = Math.max(8, y) + 'px';
  }

  boton.addEventListener('click', () => {
    if (activo) return apagar();
    activo = true;
    texto.textContent = 'Desactivar inspector';
    boton.setAttribute('aria-pressed', 'true');
  });
  document.addEventListener('pointermove', senalar);
  // En celular: tocar señala sin seguir el enlace
  document.addEventListener('click', (e) => {
    if (activo && !boton.contains(e.target)) { e.preventDefault(); senalar(e); }
  }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && activo) apagar(); });
}


// Pone el enlace del repositorio en todos los botones de GitHub
function ponerRepo() {
  document.querySelectorAll('.enlace-repo').forEach((a) => { a.href = REPO; });
}


/* ===== Arranque: se ejecuta todo cuando el script carga ===== */
iniciarMenu();
ponerAnio();
iniciarTema();
iniciarFiltro();
partirTextos();
iniciarAparicion();
iniciarIntro();
iniciarEscritura();
iniciarContadores();
iniciarScroll();
iniciarMovimiento();
iniciarLineaTiempo();
iniciarReflexion();
iniciarCursor();
iniciarExplorador();
iniciarTraductor();
iniciarInspector();
ponerRepo();
