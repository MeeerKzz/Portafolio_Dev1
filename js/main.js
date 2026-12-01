/* =============================================================
   main.js — comportamiento del portafolio
   Kevin Doblas · Yenifer Guevara · Cristian Rios · ITSE 2026
   Cada función hace UNA cosa; al final del archivo se llaman todas.
   ============================================================= */

// Enlace del repositorio en GitHub (se usa en las tarjetas y en el explorador)
const REPO = 'https://github.com/USUARIO-GITHUB/portafolio';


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
  try { guardado = localStorage.getItem('tema'); } catch (e) { /* sin almacenamiento */ }

  function aplicar(tema) {
    document.documentElement.classList.toggle('claro', tema === 'claro');
    boton.textContent = tema === 'claro' ? '☀️' : '🌙';
  }
  aplicar(guardado || 'oscuro');

  boton.addEventListener('click', () => {
    const nuevo = document.documentElement.classList.contains('claro') ? 'oscuro' : 'claro';
    aplicar(nuevo);
    try { localStorage.setItem('tema', nuevo); } catch (e) { /* sin almacenamiento */ }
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
      b.classList.toggle('bg-oro', activo);
      b.classList.toggle('text-indigo', activo);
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
        entrada.target.classList.add('visible');
        observador.unobserve(entrada.target);   // solo se anima una vez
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
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) paso();
}


// 7) Terminal del inicio: escribe un pedazo del proyecto Trivia en C++
function iniciarTerminal() {
  const terminal = document.getElementById('terminal');
  const lineas = [
    '// Proyecto: Trivia Panamá y Tecnología',
    '#include <iostream>',
    'using namespace std;',
    '',
    'int main() {',
    '  string nombre = leerNombre();',
    '  int puntaje = jugarPartida();',
    '  cout << nombre << ": " << puntaje;',
    '  return 0;',
    '}'
  ];
  let fila = 0, col = 0;

  function escribir() {
    if (fila >= lineas.length) {                    // terminó: espera y reinicia
      setTimeout(() => { fila = 0; col = 0; terminal.textContent = ''; escribir(); }, 3500);
      return;
    }
    const actual = lineas[fila];
    col++;
    const hechas = lineas.slice(0, fila).join('\n');
    terminal.textContent = (fila ? hechas + '\n' : '') + actual.slice(0, col);
    if (col >= actual.length) { fila++; col = 0; }
    setTimeout(escribir, col === 0 ? 180 : 32);
  }
  escribir();
}


// 8) Barra de progreso, enlace activo del menú y botón "volver arriba"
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

    // La sección activa es la última cuyo borde superior ya pasó
    let actual = '';
    secciones.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) actual = s.id; });
    enlaces.forEach((a) => {
      const activo = a.getAttribute('href') === '#' + actual;
      a.classList.toggle('text-acento', activo);
      a.classList.toggle('bg-oro/10', activo);
    });
  }
  addEventListener('scroll', actualizar, { passive: true });
  actualizar();
}


// 9) Fondo animado: puntos que flotan y se unen con líneas, más símbolos de código
function iniciarFondo() {
  const canvas = document.getElementById('fondo');
  const ctx = canvas.getContext('2d');
  const luz = document.getElementById('luz');
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const simbolos = ['{ }', '</>', ';', 'if', 'for', '<-', 'cout', 'FinSi', '[ i ]', '==', '++'];
  let puntos = [], ancho = 0, alto = 0, raton = { x: -999, y: -999 };

  function crear() {
    ancho = canvas.width = innerWidth * devicePixelRatio;
    alto = canvas.height = innerHeight * devicePixelRatio;
    const cantidad = Math.min(90, Math.round(innerWidth * innerHeight / 16000));
    puntos = Array.from({ length: cantidad }, (_, n) => ({
      x: Math.random() * ancho,
      y: Math.random() * alto,
      vx: (Math.random() - 0.5) * 0.35 * devicePixelRatio,
      vy: (Math.random() - 0.5) * 0.35 * devicePixelRatio,
      texto: n % 6 === 0 ? simbolos[n % simbolos.length] : null   // 1 de cada 6 es un símbolo
    }));
  }

  function dibujar() {
    const color = getComputedStyle(document.documentElement).getPropertyValue('--c-particula').trim();
    const d = devicePixelRatio, maximo = 130 * d;
    ctx.clearRect(0, 0, ancho, alto);
    ctx.font = `${12 * d}px "JetBrains Mono", monospace`;

    for (const p of puntos) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > ancho) p.vx *= -1;   // rebota en los bordes
      if (p.y < 0 || p.y > alto) p.vy *= -1;
      if (p.texto) {
        ctx.fillStyle = `rgba(${color},.35)`;
        ctx.fillText(p.texto, p.x, p.y);
      } else {
        ctx.fillStyle = `rgba(${color},.55)`;
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.6 * d, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Líneas entre puntos cercanos (y hacia el mouse)
    for (let a = 0; a < puntos.length; a++) {
      for (let b = a + 1; b < puntos.length; b++) {
        const dist = Math.hypot(puntos[a].x - puntos[b].x, puntos[a].y - puntos[b].y);
        if (dist < maximo) {
          ctx.strokeStyle = `rgba(${color},${0.16 * (1 - dist / maximo)})`;
          ctx.beginPath(); ctx.moveTo(puntos[a].x, puntos[a].y); ctx.lineTo(puntos[b].x, puntos[b].y); ctx.stroke();
        }
      }
      const dm = Math.hypot(puntos[a].x - raton.x, puntos[a].y - raton.y);
      if (dm < maximo * 1.4) {
        ctx.strokeStyle = `rgba(${color},${0.3 * (1 - dm / (maximo * 1.4))})`;
        ctx.beginPath(); ctx.moveTo(puntos[a].x, puntos[a].y); ctx.lineTo(raton.x, raton.y); ctx.stroke();
      }
    }
    if (!quieto) requestAnimationFrame(dibujar);
  }

  addEventListener('resize', crear);
  addEventListener('pointermove', (e) => {
    raton = { x: e.clientX * devicePixelRatio, y: e.clientY * devicePixelRatio };
    luz.style.left = e.clientX + 'px';
    luz.style.top = e.clientY + 'px';
  });
  crear();
  dibujar();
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

// Devuelve el HTML de un elemento tal como está en la página (sin las clases que agrega JS)
function htmlDe(selector, maxLineas) {
  const copia = document.querySelector(selector).cloneNode(true);
  [copia, ...copia.querySelectorAll('*')].forEach((el) => {
    el.classList.remove('visible', 'inspeccionado');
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

// Lista de fragmentos. Cada nota es [texto o expresión a buscar, explicación]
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
      ['<header', 'El encabezado fijo con el logo, el menú y los botones.'],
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
    codigo: () => htmlDe('#encabezado', 40),
    intro: 'El menú tiene dos versiones: una para computadora y otra para celular. Tailwind decide cuál se ve según el ancho de la pantalla.',
    notas: [
      ['<header id="encabezado"', 'fixed inset-x-0 top-0: el encabezado queda pegado arriba aunque hagas scroll. z-40 lo pone por encima del resto.'],
      ['<nav', 'vidrio es una utilidad propia (panel transparente con desenfoque). flex + justify-between pone el logo a la izquierda y los botones a la derecha.'],
      ['id="menu-escritorio"', 'hidden md:flex: oculto en celular y visible desde 768 px. Así se hace el menú responsive.'],
      ['href="#sobre-mi"', 'Enlace interno: el # salta a la sección con ese id.'],
      ['id="btn-tema"', 'Botón del modo claro/oscuro. JavaScript lo escucha con addEventListener.'],
      ['id="btn-menu"', 'El botón ☰. md:hidden lo oculta en computadora. aria-expanded le dice a los lectores de pantalla si el menú está abierto.'],
      ['id="menu-movil"', 'El menú del celular empieza con la clase hidden. Al tocar ☰, JavaScript se la quita y aparece.']
    ]
  },
  {
    titulo: 'Una tarjeta de evidencia', archivo: 'index.html — #evidencias', tipo: 'html',
    codigo: () => htmlDe('#evidencias article'),
    intro: 'Todas las tarjetas siguen el mismo patrón: imagen, fecha, título, descripción, "Lo que aprendí" y el botón que abre el PDF.',
    notas: [
      ['<article', 'article agrupa una pieza de contenido independiente. group permite que la imagen reaccione cuando el mouse pasa por TODA la tarjeta (group-hover).'],
      ['aspect-[16/10]', 'Caja con proporción 16:10. overflow-hidden recorta lo que sobresale de la imagen.'],
      ['<img', 'src apunta a la carpeta img/. alt describe la imagen para personas ciegas o si no carga. loading="lazy" la carga solo cuando te acercas.'],
      ['object-cover', 'La imagen llena la caja sin deformarse. group-hover:scale-105 la agranda 5 % al pasar el mouse por la tarjeta.'],
      ['<h4', 'Título de la tarjeta, con la fuente Fraunces (font-serif).'],
      ['Lo que aprendí', 'border-l-4 border-oro dibuja la raya dorada a la izquierda; bg-oro/10 es un fondo dorado al 10 %.'],
      ['target="_blank"', 'Abre el PDF en otra pestaña. rel="noopener" es una medida de seguridad. mt-auto empuja el enlace al fondo de la tarjeta.']
    ]
  },
  {
    titulo: 'Footer y año', archivo: 'index.html — <footer>', tipo: 'html',
    codigo: () => htmlDe('footer'),
    intro: 'El pie de página. El número del año no está escrito a mano: lo pone la función ponerAnio().',
    notas: [
      ['<footer', 'border-t border-borde dibuja una línea arriba; text-center centra el texto.'],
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
      ['oculto ? \'☰\' : \'✕\'', 'Operador ternario: es un Si/SiNo en una línea. Si está oculto muestra ☰; si no, ✕.'],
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
      ['dataset', 'dataset lee los atributos data-… del HTML: data-unidad="2" se lee como grupo.dataset.unidad.'],
      ['filtrar(\'todas\')', 'Al cargar la página se muestran todas las evidencias.']
    ]
  },
  {
    titulo: 'Modo claro / oscuro', archivo: 'js/main.js', tipo: 'js',
    codigo: () => iniciarTema.toString(),
    intro: 'Pone o quita la clase "claro" en <html>. El CSS cambia las variables de color y toda la página cambia de golpe. localStorage lo recuerda.',
    notas: [
      ['localStorage.getItem', 'Lee lo que el navegador guardó la última vez. try/catch evita que la página falle si el navegador no permite guardar.'],
      ['function aplicar', 'Recibe "claro" u "oscuro" y pone la clase en <html> y el ícono correcto en el botón.'],
      ['contains(\'claro\')', 'Pregunta si <html> ya tiene la clase "claro" para decidir cuál es el tema nuevo.'],
      ['localStorage.setItem', 'Guarda el tema elegido para que se mantenga al recargar.']
    ]
  },
  {
    titulo: 'Aparecer al hacer scroll', archivo: 'js/main.js', tipo: 'js',
    codigo: () => iniciarAparicion.toString(),
    intro: 'Los elementos con la clase "aparecer" empiezan invisibles. Cuando entran en la pantalla, JavaScript les pone "visible" y el CSS los anima.',
    notas: [
      ['IntersectionObserver', 'Un "observador" del navegador que avisa cuando un elemento entra o sale de la pantalla.'],
      ['isIntersecting', 'true cuando el elemento ya se ve. En ese momento se le agrega la clase visible.'],
      ['unobserve', 'Deja de observarlo: la animación ocurre una sola vez.'],
      ['threshold', '0.12 = se activa cuando se ve el 12 % del elemento.']
    ]
  },
  {
    titulo: 'Fondo animado', archivo: 'js/main.js', tipo: 'js',
    codigo: () => iniciarFondo.toString(),
    intro: 'Dibuja en un <canvas> puntos y símbolos de código que flotan y se unen con líneas cuando están cerca (también hacia el mouse).',
    notas: [
      ['getContext(\'2d\')', 'El "pincel" 2D del canvas: con él se dibujan círculos, líneas y texto.'],
      ['function crear', 'Ajusta el tamaño del canvas a la ventana y crea los puntos con posiciones y velocidades al azar (Math.random).'],
      ['n % 6 === 0', 'Módulo: 1 de cada 6 puntos se dibuja como un símbolo de código en vez de un círculo.'],
      ['p.vx *= -1', 'Si el punto llega al borde, su velocidad cambia de signo: rebota.'],
      ['Math.hypot', 'Calcula la distancia entre dos puntos (Pitágoras). Si es menor que el máximo, se dibuja una línea; más cerca = más visible.'],
      ['requestAnimationFrame', 'Le pide al navegador volver a llamar a dibujar en el siguiente cuadro: así se logra la animación (unas 60 veces por segundo).']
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
    h.textContent = numero ? `Línea ${numero}` : titulo;
    const p = document.createElement('p');
    p.className = 'mt-1';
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
      fila.innerHTML = `<span class="n select-none pr-3 text-right text-white/30">${n + 1}</span><span class="whitespace-pre">${colorear(linea, f.tipo)}</span>`;
      const i = f.notas.findIndex(([buscar], k) => !usadas.has(k) && linea.includes(buscar));
      if (i >= 0) {
        usadas.add(i);
        fila.classList.add('con-nota');
        fila.tabIndex = 0;
        const elegir = () => {
          vista.querySelectorAll('.elegida').forEach((e) => e.classList.remove('elegida'));
          fila.classList.add('elegida');
          mostrarNota(f.titulo, f.notas[i][1], n + 1);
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
      b.classList.toggle('border-oro', activo);
      b.classList.toggle('text-acento', activo);
      b.setAttribute('aria-selected', String(activo));
    });
  }

  // Un botón por fragmento, con una etiqueta de color según el archivo
  FRAGMENTOS.forEach((f, k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.className = 'vidrio flex-none rounded-xl px-3 py-2 text-left text-sm transition hover:border-oro';
    b.innerHTML = `<span class="mr-1.5 font-mono text-[10px] ${f.tipo === 'html' ? 'text-rosa' : 'text-menta'}">${f.tipo.toUpperCase()}</span>`;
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
  const COLORES = { oro: 'dorado', naranja: 'naranja', menta: 'verde menta', cielo: 'celeste', rosa: 'rosado', indigo: 'índigo oscuro', noche: 'igual al fondo de la página', tinta: 'principal', suave: 'suave (secundario)', acento: 'de acento (dorado)', panel: 'de panel de vidrio', borde: 'de los bordes', white: 'blanco', black: 'negro', transparent: 'transparente' };
  const PREFIJOS = { sm: 'desde 640 px', md: 'desde 768 px (tableta)', lg: 'desde 1024 px (laptop)', xl: 'desde 1280 px', hover: 'al pasar el mouse', focus: 'al enfocar con el teclado o clic', 'group-hover': 'cuando el mouse pasa por la tarjeta completa', dark: 'en modo oscuro del sistema' };
  const TAMANOS = { xs: 'muy pequeño', sm: 'pequeño', base: 'normal', lg: 'grande', xl: 'más grande', '2xl': 'muy grande', '3xl': 'enorme', '4xl': 'enorme', '5xl': 'gigante', '6xl': 'gigante', '7xl': 'gigante' };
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
    b === 'flex-1' ? 'Ocupa todo el espacio libre de la fila' :
    b === 'flex-none' ? 'No se estira ni se encoge' :
    b === 'place-items-center' ? 'Centra el contenido en ambos ejes' :
    b === 'self-center' ? 'Se centra a sí mismo dentro de la fila' :
    b === 'pointer-events-none' ? 'Ignora el mouse (los clics pasan a través)' :
    b === 'break-all' ? 'Permite cortar palabras largas para que no se salgan' :
    b === 'sticky' ? 'Se pega al borde al hacer scroll' :
    b === 'flex-col' ? 'Los elementos van en columna, uno debajo del otro' :
    b === 'flex-wrap' ? 'Si no caben, los elementos bajan a otra línea' :
    b === 'items-center' ? 'Centra verticalmente los elementos de la fila' :
    b === 'justify-between' ? 'Separa los elementos hacia los extremos' :
    b === 'justify-center' ? 'Centra horizontalmente los elementos' :
    b === 'transition' ? 'Anima suavemente los cambios (color, tamaño, posición)' :
    b === 'object-cover' ? 'La imagen llena su caja y se recorta sin deformarse' :
    b === 'shadow-lg' || b === 'shadow-2xl' ? 'Sombra grande debajo del elemento' :
    b === 'border' ? 'Borde de 1 px' :
    b === 'fixed' ? 'Fija el elemento en la pantalla aunque hagas scroll' :
    b === 'relative' ? 'Posición relativa (sirve de referencia para hijos absolute)' :
    b === 'absolute' ? 'Posición absoluta respecto al padre relative' :
    b === 'uppercase' ? 'Texto en MAYÚSCULAS' :
    b === 'italic' ? 'Texto en cursiva' :
    b === 'text-center' ? 'Texto centrado' :
    b === 'overflow-hidden' ? 'Recorta lo que se sale de la caja' :
    b === 'truncate' ? 'Corta el texto largo con "…"' :
    b === 'group' ? 'Marca el elemento como grupo para usar group-hover en sus hijos' :
    b === 'vidrio' ? 'Utilidad propia: panel semitransparente con desenfoque y borde' :
    b === 'titulo-brillo' ? 'Utilidad propia: texto con degradado dorado animado' :
    b === 'aparecer' ? 'Clase propia: JavaScript la anima al hacer scroll' :
    (m = b.match(/^text-(xs|sm|base|lg|xl|\dxl)$/)) ? `Tamaño de letra ${TAMANOS[m[1]]}` :
    (m = b.match(/^text-(.+)$/)) ? `Color de texto ${color(m[1])}` :
    (m = b.match(/^bg-(.+)$/)) ? `Fondo ${color(m[1])}` :
    (m = b.match(/^border-([lrtbxy])(-\d)?$/)) ? `Borde solo en un lado (${{ l: 'izquierdo', r: 'derecho', t: 'arriba', b: 'abajo', x: 'izquierda y derecha', y: 'arriba y abajo' }[m[1]]})` :
    (m = b.match(/^border-(.+)$/)) ? `Borde de color ${color(m[1])}` :
    (m = b.match(/^font-(bold|semibold|extrabold|medium|light)$/)) ? `Letra ${{ bold: 'negrita', semibold: 'seminegrita', extrabold: 'extra negrita', medium: 'media', light: 'delgada' }[m[1]]}` :
    (m = b.match(/^font-(serif|sans|mono)$/)) ? `Fuente ${{ serif: 'Fraunces (títulos)', sans: 'Sora (texto)', mono: 'JetBrains Mono (código)' }[m[1]]}` :
    (m = b.match(/^p([xytblr]?)-(.+)$/)) ? `Relleno interno ${{ '': 'en todos los lados', x: 'izquierda y derecha', y: 'arriba y abajo', t: 'arriba', b: 'abajo', l: 'izquierda', r: 'derecha' }[m[1]]}: ${espacio(m[2])}` :
    (m = b.match(/^m([xytblr]?)-(.+)$/)) ? (m[1] === 'x' && m[2] === 'auto' ? 'Centra el elemento horizontalmente' : `Margen externo ${{ '': 'en todos los lados', x: 'izquierda y derecha', y: 'arriba y abajo', t: 'arriba', b: 'abajo', l: 'izquierda', r: 'derecha' }[m[1]]}: ${espacio(m[2])}`) :
    (m = b.match(/^gap-(.+)$/)) ? `Espacio entre elementos: ${espacio(m[1])}` :
    (m = b.match(/^grid-cols-(\d+)$/)) ? `Cuadrícula de ${m[1]} columna${m[1] > 1 ? 's' : ''}` :
    (m = b.match(/^(max-w|min-h|w|h|size)-(.+)$/)) ? `${{ 'max-w': 'Ancho máximo', 'min-h': 'Alto mínimo', w: 'Ancho', h: 'Alto', size: 'Ancho y alto' }[m[1]]}: ${m[2] === 'full' ? '100 %' : /^\d+$/.test(m[2]) ? espacio(m[2]) : m[2]}` :
    (m = b.match(/^rounded(-.+)?$/)) ? (m[1] === '-full' ? 'Esquinas totalmente redondas (círculo o píldora)' : 'Esquinas redondeadas') :
    (m = b.match(/^opacity-(\d+)$/)) ? `Opacidad del ${m[1]} %` :
    (m = b.match(/^(scale|translate-[xy])-(.+)$/)) ? `${m[1] === 'scale' ? 'Escala' : 'Desplaza'} ${negativo ? '(negativo) ' : ''}${m[1] === 'scale' ? m[2] + ' %' : espacio(m[2])}` :
    (m = b.match(/^z-(\d+)$/)) ? `Capa ${m[1]}: más alto = más adelante` :
    (m = b.match(/^aspect-(.+)$/)) ? `Proporción fija ${m[1].replace(/[\[\]]/g, '')}` :
    (m = b.match(/^tracking-(.+)$/)) ? 'Espacio entre letras' :
    (m = b.match(/^leading-(.+)$/)) ? 'Altura de línea (espacio entre renglones)' :
    (m = b.match(/^(top|left|right|bottom|inset(-[xy])?)-(.+)$/)) ? `Posición ${m[1]}: ${espacio(m[3])}` :
    null;

  if (!texto) return null;
  if (negativo && !/Desplaza/.test(texto)) texto += ' (en negativo)';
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
      p.innerHTML = `<code class="font-mono text-acento"></code> → `;
      p.firstChild.textContent = c;
      p.append(t || 'No la conozco todavía. Prueba con bg-oro, p-6, md:grid-cols-3…');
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
    boton.textContent = '🔍 Activar inspector';
    boton.setAttribute('aria-pressed', 'false');
  }

  function señalar(e) {
    if (!activo || e.target === boton || globo.contains(e.target)) return;
    actual?.classList.remove('inspeccionado');
    actual = e.target;
    actual.classList.add('inspeccionado');
    const clases = [...actual.classList].filter((c) => c !== 'inspeccionado' && c !== 'visible');
    const id = actual.id ? `#${actual.id}` : '';
    const lineas = clases.slice(0, 5).map((c) => `<li><span class="text-oro"></span> <span class="text-white/70"></span></li>`).join('');
    globo.innerHTML = `<p class="mb-1 text-sm"><span class="text-rosa">&lt;${actual.tagName.toLowerCase()}&gt;</span> <span class="text-cielo"></span></p><ul class="space-y-1">${lineas}</ul>${clases.length > 5 ? `<p class="mt-1 text-white/50">+ ${clases.length - 5} clases más</p>` : ''}${clases.length ? '' : '<p class="text-white/50">Sin clases de Tailwind</p>'}`;
    globo.querySelector('.text-cielo').textContent = id;
    globo.querySelectorAll('li').forEach((li, k) => {
      li.children[0].textContent = clases[k];
      li.children[1].textContent = traducirClase(clases[k]) || '';
    });
    const x = Math.min(e.clientX + 16, innerWidth - 300);
    const y = Math.min(e.clientY + 16, innerHeight - globo.offsetHeight - 10);
    globo.style.left = Math.max(8, x) + 'px';
    globo.style.top = Math.max(8, y) + 'px';
    globo.classList.remove('hidden');
  }

  boton.addEventListener('click', () => {
    if (activo) return apagar();
    activo = true;
    boton.textContent = '✋ Desactivar inspector';
    boton.setAttribute('aria-pressed', 'true');
  });
  document.addEventListener('pointermove', señalar);
  // En celular: tocar señala sin seguir el enlace
  document.addEventListener('click', (e) => {
    if (activo && e.target !== boton && !boton.contains(e.target)) { e.preventDefault(); señalar(e); }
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
iniciarTerminal();
iniciarScroll();
iniciarFondo();
iniciarExplorador();
iniciarTraductor();
iniciarInspector();
ponerRepo();
