# Portafolio web — Doblas · Guevara · Rios

Portafolio de **Kevin Doblas, Yenifer Guevara y Cristian Rios**, estudiantes de Desarrollo de Software del ITSE (Panamá). Reúne nuestras evidencias del cuatrimestre: algoritmos, PSeInt, vectores y C++. Proyecto final HDI2000 con el Prof. Jahir Agudo.

🔗 **Página publicada:** https://portafolio-dgr-itse.vercel.app
📦 **Repositorio:** https://github.com/MeeerKzz/Portafolio_Dev1

## Tecnologías

- **HTML5** semántico (`header`, `nav`, `main`, `section`, `footer`)
- **Tailwind CSS v4**, cargado desde un CDN (nuestra única dependencia)
- **JavaScript** en `js/main.js`
- **Git + GitHub** para el historial de versiones
- **Vercel** para publicar (cada `git push` publica solo)

## Estructura

```
portafolio/
├── index.html   ← la página
├── README.md
├── js/main.js   ← comportamiento
├── img/         ← capturas de las evidencias
└── docs/        ← PDFs de las evidencias
```

## Secciones

`inicio` · `sobre-mi` · `habilidades` · `evidencias` (9 tarjetas, Unidades I a V) · `linea-de-tiempo` · `reflexion` · `codigo` (sección extra) · `contacto`

## Diseño

Identidad "Aurora": fondo oscuro verde azulado con una aurora boreal animada (canvas), paneles de vidrio, colores aguamarina, celeste, lima y coral, tipografías Bricolage Grotesque, Manrope y JetBrains Mono. Tiene modo claro.

## JavaScript

1. Menú hamburguesa en el celular
2. Año automático en el footer
3. Extras: modo claro/oscuro que se recuerda, filtro de evidencias por unidad, aparición en cascada al hacer scroll, efecto máquina de escribir, números que cuentan, aurora y luciérnagas animadas en canvas, tarjetas con inclinación 3D y foco de luz, línea de tiempo que se rellena al bajar, dock con la sección activa y botón "volver arriba"
4. **Sección "Así está hecha esta página"**: un explorador que lee el HTML y el JavaScript reales de la página y explica cada línea, un traductor de clases de Tailwind y un modo inspector

## Uso de IA

Usamos **Claude (Anthropic)** como tutor y asistente para:

- Generar la primera versión de la estructura y del diseño (inspirado en nuestra web anterior sobre Veraguas).
- Convertir los trabajos a PDF y borrar datos personales (cédula) antes de publicarlos.
- Encontrar y corregir errores (resaltado de sintaxis, espacios del `<br>`, ligaduras de la fuente).
- Explicar el código. Las explicaciones de la sección "Código" de la página salen de ahí.

Los trabajos (evidencias), los textos personales y las decisiones son nuestros. Revisamos todo antes de publicarlo. El detalle está en la bitácora de IA.

## Puntos extra

- Modo oscuro / claro bien implementado (se recuerda al recargar).
- Sección interactiva que explica el propio código de la página.
