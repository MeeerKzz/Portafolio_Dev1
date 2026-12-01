/* =============================================================
   main.js — comportamiento del portafolio
   Kevin Doblas · Yenifer Guevara · Cristian Rios · ITSE 2026
   Cada función hace UNA cosa; al final del archivo se llaman todas.
   ============================================================= */

// Enlace del repositorio en GitHub (se usa en las tarjetas y en el contacto)
const REPO = 'https://github.com/MeeerKzz/Portafolio_Dev1';

// ¿El usuario pidió menos movimiento en su sistema? Entonces no animamos.
const QUIETO = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


// 1) Menú hamburguesa: muestra u oculta el menú en celular
function iniciarMenu() {
  const boton = document.getElementById('btn-menu');   // el botón ☰
  const menu = document.getElementById('menu-movil');  // la lista de enlaces

  boton.addEventListener('click', () => {               // al hacer clic…
    const oculto = menu.classList.toggle('hidden');     // …quita o pone 'hidden'
    menu.classList.toggle('flex', !oculto);             // visible = en columna
    boton.textContent = oculto ? '☰' : '✕';             // cambia el ícono
    boton.setAttribute('aria-expanded', String(!oculto));
  });

  // Al tocar un enlace, el menú se cierra solo
  menu.querySelectorAll('a').forEach((enlace) => {
    enlace.addEventListener('click', () => {
      menu.classList.add('hidden');
      menu.classList.remove('flex');
      boton.textContent = '☰';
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
  let guardado = null;
  try { guardado = localStorage.getItem('tema-aurora'); } catch (e) { /* sin almacenamiento */ }

  function aplicar(tema) {
    document.documentElement.classList.toggle('claro', tema === 'claro');
    boton.textContent = tema === 'claro' ? '☀️' : '🌙';
  }
  aplicar(guardado || 'oscuro');

  boton.addEventListener('click', () => {
    const nuevo = document.documentElement.classList.contains('claro') ? 'oscuro' : 'claro';
    aplicar(nuevo);
    try { localStorage.setItem('tema-aurora', nuevo); } catch (e) { /* sin almacenamiento */ }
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
    });
    botones.forEach((b) => {
      const activo = b.dataset.filtro === valor;
      b.classList.toggle('bg-aqua', activo);
      b.classList.toggle('text-abismo', activo);
      b.classList.toggle('font-semibold', activo);
      b.setAttribute('aria-pressed', String(activo));
    });
  }

  botones.forEach((b) => b.addEventListener('click', () => filtrar(b.dataset.filtro)));
  filtrar('todas');
}


// 5) Animación de aparición al hacer scroll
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
        // En cascada: cada hermano aparece 90 ms después del anterior
        const hermanos = [...entrada.target.parentElement.children].filter((h) => h.classList.contains('aparecer'));
        const orden = Math.max(0, hermanos.indexOf(entrada.target));
        entrada.target.style.transitionDelay = `${Math.min(orden, 6) * 90}ms`;
        entrada.target.classList.add('visible');
        observador.unobserve(entrada.target);   // solo se anima una vez
        setTimeout(() => { entrada.target.style.transitionDelay = ''; }, 1600);
      }
    });
  }, { threshold: 0.12 });
  elementos.forEach((el) => observador.observe(el));
}


// 6) Efecto "máquina de escribir" en la frase del inicio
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
    if (!borrando && letra === texto.length) { borrando = true; espera = 2200; }
    else if (borrando && letra === 0) { borrando = false; i = (i + 1) % textos.length; espera = 400; }
    setTimeout(paso, espera);
  }
  if (!QUIETO) setTimeout(paso, 1500);
}


// 7) Números que cuentan desde 0 cuando aparecen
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


// 8) Barra de progreso, ícono activo del dock y botón "volver arriba"
function iniciarScroll() {
  const barra = document.getElementById('progreso');
  const arriba = document.getElementById('btn-arriba');
  const enlaces = document.querySelectorAll('#menu-escritorio a');
  const secciones = document.querySelectorAll('main > section');

  function actualizar() {
    const total = document.documentElement.scrollHeight - innerHeight;
    barra.style.transform = `scaleX(${total > 0 ? scrollY / total : 0})`;

    const mostrar = scrollY > 400;                       // más de 400 px
    arriba.classList.toggle('opacity-0', !mostrar);
    arriba.classList.toggle('translate-y-4', !mostrar);
    arriba.classList.toggle('pointer-events-none', !mostrar);

    // La sección activa es la última cuyo borde superior ya pasó el 40 % de la pantalla
    let actual = 'inicio';
    secciones.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) actual = s.id; });
    enlaces.forEach((a) => a.classList.toggle('activo', a.getAttribute('href') === '#' + actual));
  }
  addEventListener('scroll', actualizar, { passive: true });
  actualizar();
}


// 9) Fondo aurora: cintas de colores que ondulan y siguen un poco al mouse
function iniciarFondo() {
  const canvas = document.getElementById('fondo');
  const ctx = canvas.getContext('2d');
  const ESCALA = 0.25;                     // se dibuja pequeño (el CSS lo desenfoca y lo estira)
  // Cada cinta: color, altura base (0-1), amplitud, frecuencia y velocidad
  const cintas = [
    { color: [62, 230, 193], base: 0.22, amp: 0.10, frec: 1.6, vel: 0.00022 },
    { color: [56, 189, 248], base: 0.38, amp: 0.13, frec: 1.1, vel: 0.00017 },
    { color: [198, 243, 107], base: 0.30, amp: 0.07, frec: 2.3, vel: 0.00029 },
    { color: [255, 122, 107], base: 0.70, amp: 0.09, frec: 1.3, vel: 0.00013 }
  ];
  let ancho = 0, alto = 0, mx = 0.5, my = 0.5, ox = 0, oy = 0;

  function medir() {
    ancho = canvas.width = Math.ceil(innerWidth * ESCALA);
    alto = canvas.height = Math.ceil(innerHeight * ESCALA);
  }

  function dibujar(t) {
    ctx.clearRect(0, 0, ancho, alto);
    ox += (mx - 0.5 - ox) * 0.03;           // el mouse empuja la aurora suavemente
    oy += (my - 0.5 - oy) * 0.03;
    const desplazado = scrollY * 0.00008;   // al bajar, las cintas cambian un poco

    cintas.forEach((c, n) => {
      ctx.beginPath();
      for (let x = 0; x <= ancho; x += 4) {
        const fx = x / ancho;
        const y = (c.base + oy * 0.12 + Math.sin(fx * c.frec * Math.PI * 2 + t * c.vel * 6 + n + desplazado * 6 + ox * 2) * c.amp
                 + Math.sin(fx * 7 + t * c.vel * 3) * 0.02) * alto;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      // Grosor de la cinta: se dibuja como trazo muy ancho
      const [r, g, b] = c.color;
      ctx.strokeStyle = `rgba(${r},${g},${b},0.55)`;
      ctx.lineWidth = alto * (0.10 + 0.04 * Math.sin(t * c.vel * 4 + n));
      ctx.lineCap = 'round';
      ctx.stroke();
    });
    if (!QUIETO) requestAnimationFrame(dibujar);
  }

  addEventListener('resize', medir);
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth; my = e.clientY / innerHeight; });
  medir();
  requestAnimationFrame(dibujar);
}


// 10) Luciérnagas: puntitos de luz que suben despacio
function iniciarLuciernagas() {
  const canvas = document.getElementById('luciernagas');
  const ctx = canvas.getContext('2d');
  let puntos = [], ancho = 0, alto = 0;

  function crear() {
    const d = devicePixelRatio;
    ancho = canvas.width = innerWidth * d;
    alto = canvas.height = innerHeight * d;
    const cantidad = Math.min(45, Math.round(innerWidth / 30));
    puntos = Array.from({ length: cantidad }, () => ({
      x: Math.random() * ancho, y: Math.random() * alto,
      r: (Math.random() * 1.6 + 0.6) * d,
      v: (Math.random() * 0.25 + 0.08) * d,
      fase: Math.random() * Math.PI * 2
    }));
  }

  function dibujar(t) {
    ctx.clearRect(0, 0, ancho, alto);
    for (const p of puntos) {
      p.y -= p.v;                                              // suben
      p.x += Math.sin(t * 0.001 + p.fase) * 0.3;               // y se mecen
      if (p.y < -10) { p.y = alto + 10; p.x = Math.random() * ancho; }
      const brillo = 0.35 + 0.35 * Math.sin(t * 0.002 + p.fase); // parpadean
      ctx.fillStyle = `rgba(198,255,235,${brillo})`;
      ctx.shadowColor = 'rgba(62,230,193,.9)';
      ctx.shadowBlur = 8 * devicePixelRatio;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    if (!QUIETO) requestAnimationFrame(dibujar);
  }
  addEventListener('resize', crear);
  crear();
  requestAnimationFrame(dibujar);
}


// 11) Tarjetas vivas: foco de luz que sigue al cursor e inclinación 3D
function iniciarTarjetas() {
  // Foco: guardamos la posición del mouse dentro de la tarjeta en --x y --y
  document.querySelectorAll('.foco').forEach((tarjeta) => {
    tarjeta.addEventListener('pointermove', (e) => {
      const r = tarjeta.getBoundingClientRect();
      tarjeta.style.setProperty('--x', `${e.clientX - r.left}px`);
      tarjeta.style.setProperty('--y', `${e.clientY - r.top}px`);
    });
  });
  if (QUIETO || window.matchMedia('(pointer: coarse)').matches) return;

  // Inclinación: cuanto más lejos del centro está el mouse, más se inclina (máx. 7°)
  document.querySelectorAll('.inclinar').forEach((tarjeta) => {
    tarjeta.addEventListener('pointermove', (e) => {
      const r = tarjeta.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;    // de -0.5 a 0.5
      const py = (e.clientY - r.top) / r.height - 0.5;
      tarjeta.style.setProperty('--ry', `${px * 7}deg`);
      tarjeta.style.setProperty('--rx', `${-py * 7}deg`);
    });
    tarjeta.addEventListener('pointerleave', () => {
      tarjeta.style.setProperty('--rx', '0deg');
      tarjeta.style.setProperty('--ry', '0deg');
    });
  });
}


// 12) Línea de tiempo: la línea se rellena y los puntos se encienden al bajar
function iniciarLineaTiempo() {
  const hilo = document.getElementById('hilo');
  const relleno = document.getElementById('relleno-tiempo');
  const hitos = hilo.querySelectorAll('.hito');

  function actualizar() {
    const r = hilo.getBoundingClientRect();
    const mitad = innerHeight * 0.6;                         // "punto de lectura" de la pantalla
    // p va de 0 (la línea empieza) a 1 (la línea termina)
    const p = Math.min(1, Math.max(0, (mitad - r.top) / r.height));
    relleno.style.transform = `scaleY(${p})`;
    hitos.forEach((h) => h.classList.toggle('activo', h.getBoundingClientRect().top + 24 < mitad));
  }
  addEventListener('scroll', actualizar, { passive: true });
  actualizar();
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
    el.classList.remove('visible', 'inspeccionado', 'activo');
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
    return `    <section id="${s.id}">\n      <${etiqueta}>${titulo.innerText.replace(/\s+/g, ' ').trim()}</${etiqueta}> …\n    </section>`;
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
    '  <canvas id="fondo"></canvas>',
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
    intro: 'Así se organiza toda la página. Cada bloque es una <section> con un id; el dock y el menú saltan a ella con href="#id".',
    notas: [
      ['<!DOCTYPE html>', 'Le dice al navegador que es una página HTML5. Siempre va en la primera línea.'],
      ['<html lang="es">', 'Contenedor de toda la página. lang="es" indica que está en español (ayuda a Google y a los lectores de pantalla).'],
      ['name="viewport"', 'Obligatoria para que la página se adapte al ancho del celular.'],
      ['<title>', 'El texto de la pestaña del navegador.'],
      ['tailwindcss', 'Carga Tailwind CSS desde un CDN: nuestra única dependencia. Sin esta línea la página se vería como texto plano.'],
      ['<canvas', 'Un lienzo vacío donde JavaScript dibuja la aurora del fondo, cuadro por cuadro.'],
      ['<header', 'La navegación: el logo, el dock lateral y el menú del celular.'],
      ['<main>', 'El contenido principal. Dentro están las 8 secciones en orden.'],
      ['<h1>', 'El ÚNICO h1 de la página: nuestros nombres. Las demás secciones usan h2.'],
      ['id="nosotros"', 'Cada sección tiene un id. El enlace <a href="#nosotros"> del menú salta hasta aquí.'],
      ['id="codigo"', 'Sección extra (esta misma): explica el código de la página.'],
      ['<footer>', 'Pie de página. El año lo escribe JavaScript.'],
      ['js/main.js', 'Conecta nuestro JavaScript. Va al final del body para que el HTML ya exista cuando el script lo busque.']
    ]
  },
  {
    titulo: 'Dock y botón ☰', archivo: 'index.html — <header>', tipo: 'html',
    codigo: () => htmlDe('#encabezado', 70),
    intro: 'La navegación tiene dos versiones: un dock vertical para computadora y un menú desplegable para celular. Tailwind decide cuál se ve según el ancho de la pantalla.',
    notas: [
      ['<header id="encabezado"', 'header agrupa todo lo de navegación: logo, botones, dock y menú del celular.'],
      ['fixed inset-x-0 top-0', 'fixed inset-x-0 top-0: la barra queda pegada arriba aunque hagas scroll. pointer-events-none deja hacer clic "a través" de las partes vacías.'],
      ['vidrio', '"vidrio" es una utilidad propia (definida con @utility): fondo semitransparente con desenfoque (backdrop-filter).'],
      ['id="btn-tema"', 'Botón del modo claro/oscuro. JavaScript lo escucha con addEventListener.'],
      ['id="btn-menu"', 'El botón ☰. md:hidden lo oculta en computadora. aria-expanded le dice a los lectores de pantalla si el menú está abierto.'],
      ['class="dock', 'hidden md:block: el dock solo aparece desde 768 px. top-1/2 con -translate-y-1/2 lo centra verticalmente a la izquierda.'],
      ['id="menu-escritorio"', 'flex flex-col: los íconos van en columna. rounded-3xl redondea mucho las esquinas.'],
      ['left-14', 'La etiqueta (span) está a la derecha del ícono y empieza invisible; el CSS ".dock a:hover span" la muestra al pasar el mouse.'],
      ['id="menu-movil"', 'El menú del celular empieza con la clase hidden. Al tocar ☰, JavaScript se la quita y aparece.']
    ]
  },
  {
    titulo: 'Una tarjeta de evidencia', archivo: 'index.html — #evidencias', tipo: 'html',
    codigo: () => htmlDe('#evidencias article'),
    intro: 'Todas las tarjetas siguen el mismo patrón: imagen con etiqueta, fecha, título, descripción, "Lo que aprendimos" y el enlace que abre el PDF.',
    notas: [
      ['<article', 'article agrupa una pieza independiente. "foco" e "inclinar" son clases propias: JavaScript hace que la luz siga al cursor y que la tarjeta se incline en 3D. group permite que los hijos reaccionen con group-hover.'],
      ['aspect-[16/10]', 'Caja con proporción 16:10. overflow-hidden recorta la imagen cuando se agranda.'],
      ['<img', 'src apunta a la carpeta img/. alt describe la imagen para personas ciegas o si no carga. loading="lazy" la carga solo cuando te acercas. group-hover:scale-110 hace zoom al pasar el mouse por la tarjeta.'],
      ['backdrop-blur', 'La etiqueta flotante sobre la imagen: absolute top-3 left-3 la pone en la esquina y backdrop-blur desenfoca lo que hay detrás.'],
      ['<h4', 'Título de la tarjeta con la fuente Bricolage Grotesque (font-titulo).'],
      ['Lo que aprendimos', 'bg-aqua/10 = fondo aguamarina al 10 %; ring-1 dibuja un borde fino por fuera.'],
      ['target="_blank"', 'Abre el PDF en otra pestaña. rel="noopener" es una medida de seguridad. mt-auto empuja el enlace al fondo de la tarjeta.'],
      ['-rotate-45', 'La flecha gira -45° y se pinta de aguamarina cuando el mouse pasa por la tarjeta (group-hover).']
    ]
  },
  {
    titulo: 'Footer y año', archivo: 'index.html — <footer>', tipo: 'html',
    codigo: () => htmlDe('body > footer'),
    intro: 'El pie de página. El número del año no está escrito a mano: lo pone la función ponerAnio().',
    notas: [
      ['<footer', 'border-t border-borde dibuja una línea arriba; text-center centra el texto; md:pl-24 deja espacio para el dock.'],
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
      ['oculto ?', 'Operador ternario: es un Si/SiNo en una línea. Si está oculto muestra ☰; si no, ✕.'],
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
    intro: 'Cada pestaña tiene data-filtro y cada grupo tiene data-unidad. Si coinciden, el grupo se muestra; si no, se le pone hidden.',
    notas: [
      ['querySelectorAll', 'Busca TODOS los elementos que cumplen el selector y devuelve una lista (como un vector).'],
      ['function filtrar', 'Función interna que recibe el valor elegido ("todas", "1", "2"…).'],
      ['const mostrar', 'Condición con O (||): se muestra si el filtro es "todas" O si coincide con la unidad del grupo.'],
      ['toggle(\'hidden\', !mostrar)', 'Con un segundo valor, toggle pone la clase si es true y la quita si es false.'],
      ['bg-aqua', 'La pestaña elegida se pinta de aguamarina con letra oscura.'],
      ['filtrar(\'todas\')', 'Al cargar la página se muestran todas las evidencias.']
    ]
  },
  {
    titulo: 'Modo claro / oscuro', archivo: 'js/main.js', tipo: 'js',
    codigo: () => iniciarTema.toString(),
    intro: 'Pone o quita la clase "claro" en <html>. El CSS cambia las variables de color y toda la página cambia de golpe. localStorage lo recuerda.',
    notas: [
      ['localStorage.getItem', 'Lee lo que el navegador guardó la última vez. try/catch evita que la página falle si el navegador no permite guardar.'],
      ['function aplicar', 'Recibe "claro" u "oscuro", pone la clase en <html> y el ícono correcto en el botón.'],
      ['contains(\'claro\')', 'Pregunta si <html> ya tiene la clase "claro" para decidir cuál es el tema nuevo.'],
      ['localStorage.setItem', 'Guarda el tema elegido para que se mantenga al recargar.']
    ]
  },
  {
    titulo: 'Aparecer al hacer scroll', archivo: 'js/main.js', tipo: 'js',
    codigo: () => iniciarAparicion.toString(),
    intro: 'Los elementos con la clase "aparecer" empiezan invisibles y borrosos. Cuando entran en la pantalla, JavaScript les pone "visible" y aparecen en cascada.',
    notas: [
      ['IntersectionObserver', 'Un "observador" del navegador que avisa cuando un elemento entra o sale de la pantalla.'],
      ['isIntersecting', 'true cuando el elemento ya se ve.'],
      ['indexOf', 'Busca la posición del elemento entre sus hermanos (0, 1, 2…).'],
      ['transitionDelay', 'Retraso = posición × 90 ms: así las tarjetas aparecen una detrás de otra.'],
      ['unobserve', 'Deja de observarlo: la animación ocurre una sola vez.'],
      ['threshold', '0.12 = se activa cuando se ve el 12 % del elemento.']
    ]
  },
  {
    titulo: 'Aurora del fondo', archivo: 'js/main.js', tipo: 'js',
    codigo: () => iniciarFondo.toString(),
    intro: 'Dibuja en un <canvas> cuatro cintas de colores que ondulan con funciones seno. El CSS las desenfoca (blur) y así parecen una aurora boreal.',
    notas: [
      ['getContext(\'2d\')', 'El "pincel" 2D del canvas: con él se dibujan líneas y formas.'],
      ['const ESCALA', 'Se dibuja a un cuarto del tamaño: es más rápido y, como luego se desenfoca, no se nota.'],
      ['const cintas', 'Un arreglo de objetos: cada cinta guarda su color, altura, amplitud, frecuencia y velocidad.'],
      ['ox +=', 'Suavizado: la aurora se acerca poco a poco a la posición del mouse en vez de saltar.'],
      ['Math.sin', 'La función seno da la forma de ola. Al sumarle el tiempo (t), la ola se mueve.'],
      ['lineWidth', 'Grosor de la cinta: también cambia con el tiempo, por eso "respira".'],
      ['requestAnimationFrame', 'Le pide al navegador volver a dibujar en el siguiente cuadro (unas 60 veces por segundo).']
    ]
  },
  {
    titulo: 'Tarjetas 3D y foco de luz', archivo: 'js/main.js', tipo: 'js',
    codigo: () => iniciarTarjetas.toString(),
    intro: 'JavaScript calcula dónde está el mouse dentro de cada tarjeta y lo guarda en variables CSS; el CSS usa esas variables para mover la luz e inclinar la tarjeta.',
    notas: [
      ['querySelectorAll(\'.foco\')', 'Todas las tarjetas con la clase "foco".'],
      ['getBoundingClientRect', 'Da la posición y el tamaño de la tarjeta en la pantalla.'],
      ['setProperty(\'--x\'', 'Guarda la posición del mouse en la variable CSS --x; el degradado de luz se dibuja en ese punto.'],
      ['pointer: coarse', 'En celulares (dedo en vez de mouse) no se inclina nada.'],
      ['const px', 'Posición del mouse de -0.5 (izquierda) a 0.5 (derecha).'],
      ['px * 7', 'Multiplicado por 7: como máximo se inclina 3.5° hacia cada lado.'],
      ['pointerleave', 'Cuando el mouse sale, la tarjeta vuelve a estar derecha.']
    ]
  },
  {
    titulo: 'Línea de tiempo', archivo: 'js/main.js', tipo: 'js',
    codigo: () => iniciarLineaTiempo.toString(),
    intro: 'Mientras bajas, la línea central se llena de colores y cada año se "enciende" cuando la línea llega a él.',
    notas: [
      ['const mitad', 'El punto de lectura: el 60 % del alto de la pantalla.'],
      ['const p =', 'p es el avance de 0 a 1. Math.min y Math.max lo mantienen dentro de ese rango.'],
      ['scaleY', 'Estira la línea de color verticalmente según p (0 = nada, 1 = completa).'],
      ['classList.toggle(\'activo\'', 'Si el año ya pasó el punto de lectura, recibe la clase activo y el CSS hace brillar su punto.']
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
    h.className = 'font-mono text-xs text-acento';
    h.textContent = numero ? `◆ Línea ${numero}` : titulo;
    const p = document.createElement('p');
    p.className = 'mt-2 leading-relaxed';
    p.textContent = texto;
    nota.append(h, p);
    nota.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'ease-out' });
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
      fila.innerHTML = `<span class="n select-none pr-3 text-right text-white/30">${n + 1}</span><span class="whitespace-pre">${colorear(linea, f.tipo)}</span>`;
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
      b.classList.toggle('vidrio', !activo);          // la pestaña elegida deja de ser de vidrio…
      b.classList.toggle('bg-aqua', activo);          // …y se pinta de aguamarina
      b.classList.toggle('text-abismo', activo);
      b.setAttribute('aria-selected', String(activo));
    });
  }

  // Una pestaña por fragmento, con una etiqueta según el archivo
  FRAGMENTOS.forEach((f, k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.className = 'vidrio flex-none rounded-2xl px-4 py-2 text-sm whitespace-nowrap transition hover:border-aqua';
    b.innerHTML = `<span class="mr-1.5 font-mono text-[10px] opacity-70">${f.tipo.toUpperCase()}</span>`;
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
  const COLORES = { aqua: 'aguamarina', cielo: 'celeste', coral: 'coral', lima: 'verde lima', abismo: 'verde azulado casi negro', noche: 'igual al fondo de la página', tinta: 'del texto principal', suave: 'de texto suave', acento: 'de acento (aguamarina)', panel: 'de panel de vidrio', borde: 'de los bordes', white: 'blanco', black: 'negro', transparent: 'transparente' };
  const PREFIJOS = { sm: 'desde 640 px', md: 'desde 768 px (tableta)', lg: 'desde 1024 px (laptop)', xl: 'desde 1280 px', hover: 'al pasar el mouse', focus: 'al enfocar con el teclado o clic', 'group-hover': 'cuando el mouse pasa por la tarjeta completa', dark: 'en modo oscuro del sistema' };
  const TAMANOS = { xs: 'muy pequeño', sm: 'pequeño', base: 'normal', lg: 'grande', xl: 'más grande', '2xl': 'muy grande', '3xl': 'enorme', '4xl': 'enorme', '5xl': 'gigante', '6xl': 'gigante', '7xl': 'gigante' };
  const LADOS = { '': 'en todos los lados', x: 'izquierda y derecha', y: 'arriba y abajo', t: 'arriba', b: 'abajo', l: 'izquierda', r: 'derecha' };
  const espacio = (v) => v === 'auto' ? 'automático' : /^\[/.test(v) ? v.slice(1, -1) : isNaN(v) ? v : `${v * 4} px`;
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
    b === 'justify-between' ? 'Separa los elementos hacia los extremos' :
    b === 'justify-center' ? 'Centra horizontalmente los elementos' :
    b === 'place-items-center' ? 'Centra el contenido en ambos ejes' :
    b === 'transition' ? 'Anima suavemente los cambios (color, tamaño, posición)' :
    b === 'object-cover' ? 'La imagen llena su caja y se recorta sin deformarse' :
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
    b === 'backdrop-blur' ? 'Desenfoca lo que está detrás del elemento' :
    b === 'shadow-lg' || b === 'shadow-xl' ? 'Sombra grande debajo del elemento' :
    b === 'vidrio' ? 'Utilidad propia: panel semitransparente con desenfoque y borde' :
    b === 'texto-aurora' ? 'Utilidad propia: texto con degradado de colores que se mueve' :
    b === 'aparecer' ? 'Clase propia: JavaScript la anima al hacer scroll' :
    b === 'foco' ? 'Clase propia: una luz sigue al cursor dentro de la tarjeta' :
    b === 'inclinar' ? 'Clase propia: la tarjeta se inclina en 3D según el mouse' :
    b === 'borde-vivo' ? 'Clase propia: borde con un degradado que gira' :
    (m = b.match(/^text-(xs|sm|base|lg|xl|\dxl)$/)) ? `Tamaño de letra ${TAMANOS[m[1]]}` :
    (m = b.match(/^text-\[(.+)\]$/)) ? `Tamaño de letra exacto: ${m[1]}` :
    (m = b.match(/^text-(.+)$/)) ? `Color de texto ${color(m[1])}` :
    (m = b.match(/^bg-gradient-to-(.+)$/)) ? `Fondo con degradado hacia ${{ r: 'la derecha', l: 'la izquierda', t: 'arriba', b: 'abajo', br: 'abajo a la derecha' }[m[1]] || m[1]}` :
    (m = b.match(/^(from|via|to)-(.+)$/)) ? `Color ${{ from: 'inicial', via: 'del medio', to: 'final' }[m[1]]} del degradado: ${color(m[2])}` :
    (m = b.match(/^bg-(.+)$/)) ? `Fondo ${color(m[1])}` :
    (m = b.match(/^ring-(\d)$/)) ? `Anillo (borde por fuera) de ${m[1]} px` :
    (m = b.match(/^ring-(.+)$/)) ? `Anillo de color ${color(m[1])}` :
    (m = b.match(/^border-([lrtbxy])(-\d)?$/)) ? `Borde solo en un lado (${{ l: 'izquierdo', r: 'derecho', t: 'arriba', b: 'abajo', x: 'izquierda y derecha', y: 'arriba y abajo' }[m[1]]})` :
    (m = b.match(/^border-(\d)$/)) ? `Borde de ${m[1]} px` :
    (m = b.match(/^border-(.+)$/)) ? `Borde de color ${color(m[1])}` :
    (m = b.match(/^font-(extrabold|bold|semibold|medium|light)$/)) ? `Letra ${{ extrabold: 'extra negrita', bold: 'negrita', semibold: 'seminegrita', medium: 'media', light: 'delgada' }[m[1]]}` :
    (m = b.match(/^font-(titulo|sans|mono)$/)) ? `Fuente ${{ titulo: 'Bricolage Grotesque (títulos)', sans: 'Manrope (texto)', mono: 'JetBrains Mono (código)' }[m[1]]}` :
    (m = b.match(/^p([xytblr]?)-(.+)$/)) ? `Relleno interno ${LADOS[m[1]]}: ${espacio(m[2])}` :
    (m = b.match(/^m([xytblr]?)-(.+)$/)) ? (m[1] === 'x' && m[2] === 'auto' ? 'Centra el elemento horizontalmente' : `Margen externo ${LADOS[m[1]]}: ${espacio(m[2])}`) :
    (m = b.match(/^gap-(.+)$/)) ? `Espacio entre elementos: ${espacio(m[1])}` :
    (m = b.match(/^grid-cols-(\d+)$/)) ? `Cuadrícula de ${m[1]} columna${m[1] > 1 ? 's' : ''}` :
    (m = b.match(/^col-span-(\d+)$/)) ? `Ocupa ${m[1]} columna${m[1] > 1 ? 's' : ''} de la cuadrícula` :
    (m = b.match(/^(max-w|min-h|w|h|size)-(.+)$/)) ? `${{ 'max-w': 'Ancho máximo', 'min-h': 'Alto mínimo', w: 'Ancho', h: 'Alto', size: 'Ancho y alto' }[m[1]]}: ${m[2] === 'full' ? '100 %' : /^\d+$/.test(m[2]) ? espacio(m[2]) : m[2]}` :
    (m = b.match(/^rounded(-.+)?$/)) ? (m[1] === '-full' ? 'Esquinas totalmente redondas (círculo o píldora)' : 'Esquinas redondeadas') :
    (m = b.match(/^opacity-(\d+)$/)) ? `Opacidad del ${m[1]} %` :
    (m = b.match(/^(scale|translate-[xy]|rotate)-(.+)$/)) ? `${{ scale: 'Escala', 'translate-x': 'Desplaza en horizontal', 'translate-y': 'Desplaza en vertical', rotate: 'Gira' }[m[1]]} ${negativo ? '(negativo) ' : ''}${m[1] === 'scale' ? m[2] + ' %' : m[1] === 'rotate' ? m[2] + '°' : espacio(m[2])}` :
    (m = b.match(/^z-(\d+)$/)) ? `Capa ${m[1]}: más alto = más adelante` :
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
      p.innerHTML = '<code class="font-mono text-acento"></code> → ';
      p.firstChild.textContent = c;
      p.append(t || 'No la conozco todavía. Prueba con bg-aqua, p-6, md:grid-cols-3…');
      salida.appendChild(p);
    });
  }
  entrada.addEventListener('input', traducir);
  traducir();
}


// Modo inspector: muestra la etiqueta y las clases de lo que señalas
function iniciarInspector() {
  const boton = document.getElementById('btn-inspector');
  const globo = document.getElementById('globo');
  let activo = false, actual = null;

  function apagar() {
    activo = false;
    actual?.classList.remove('inspeccionado');
    globo.classList.add('hidden');
    boton.textContent = 'Activar inspector';
    boton.setAttribute('aria-pressed', 'false');
  }

  function senalar(e) {
    if (!activo || boton.contains(e.target) || globo.contains(e.target)) return;
    actual?.classList.remove('inspeccionado');
    actual = e.target;
    actual.classList.add('inspeccionado');
    const clases = [...actual.classList].filter((c) => !['inspeccionado', 'visible', 'activo'].includes(c));
    globo.innerHTML = '';
    const cab = document.createElement('p');
    cab.className = 'mb-1 text-sm text-coral';
    cab.textContent = `<${actual.tagName.toLowerCase()}>${actual.id ? ' #' + actual.id : ''}`;
    globo.appendChild(cab);
    const ul = document.createElement('ul');
    ul.className = 'space-y-1';
    clases.slice(0, 5).forEach((c) => {
      const li = document.createElement('li');
      li.innerHTML = '<span class="text-aqua"></span> <span class="text-white/70"></span>';
      li.children[0].textContent = c;
      li.children[1].textContent = traducirClase(c) || '';
      ul.appendChild(li);
    });
    globo.appendChild(ul);
    if (clases.length > 5 || !clases.length) {
      const extra = document.createElement('p');
      extra.className = 'mt-1 text-white/50';
      extra.textContent = clases.length ? `+ ${clases.length - 5} clases más` : 'Sin clases de Tailwind';
      globo.appendChild(extra);
    }
    globo.classList.remove('hidden');
    const x = Math.min(e.clientX + 16, innerWidth - globo.offsetWidth - 10);
    const y = Math.min(e.clientY + 16, innerHeight - globo.offsetHeight - 10);
    globo.style.left = Math.max(8, x) + 'px';
    globo.style.top = Math.max(8, y) + 'px';
  }

  boton.addEventListener('click', () => {
    if (activo) return apagar();
    activo = true;
    boton.textContent = 'Desactivar inspector';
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
iniciarAparicion();
iniciarEscritura();
iniciarContadores();
iniciarScroll();
iniciarFondo();
iniciarLuciernagas();
iniciarTarjetas();
iniciarLineaTiempo();
iniciarExplorador();
iniciarTraductor();
iniciarInspector();
ponerRepo();
