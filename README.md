# CalcTEC

Guías de calculadoras científicas para cursos de matemática del Tecnológico de Costa Rica. Sitio estático e independiente, escrito en español costarricense.

Admite las familias Casio ES PLUS de primera edición (fx-570LA PLUS, fx-991LA PLUS, fx-570ES PLUS, fx-991ES PLUS), ClassWiz X/EX (fx-570LA X, fx-991LA X, fx-570EX, fx-991EX) y ClassWiz CW (fx-570LA CW, fx-991LA CW, fx-570CW, fx-991CW). Las ilustraciones representan teclados latinoamericanos y adaptan las etiquetas principales de las variantes internacionales; no son emuladores.

## Desarrollo

Requiere Node.js 24 y npm.

```sh
npm ci
npm run dev
```

React y TypeScript con Vite, CSS, KaTeX y SVG originales. No usa servicios externos durante la navegación. Las preferencias de calculadora y apariencia se guardan en localStorage; si está bloqueado, funcionan durante la visita.

```sh
npm run build
npm run preview
```

El build verifica TypeScript y genera `dist/`. La notación matemática se carga al abrir una guía. Los enlaces con hash permiten abrir y recargar guías sin reglas de servidor: `#/guia/matrix-determinant`.

## Publicación

[CalcTEC en GitHub Pages](https://rgdan.github.io/CalcTEC/). El workflow `.github/workflows/deploy.yml` instala con `npm ci`, compila y publica mediante las acciones oficiales de GitHub Pages al enviar cambios a `main`. También admite ejecución manual. Vite usa rutas relativas (`base: './'`) para funcionar bajo `/CalcTEC/` y otros subdirectorios.

En GitHub, **Settings → Pages → Build and deployment → Source: GitHub Actions**. Se necesitan permisos de administración para configurar Pages y permisos de escritura para enviar cambios. El entorno `github-pages` debe permitir despliegues desde `main`. No se necesita una rama de publicación ni se debe versionar `dist/`.

La configuración sigue la [documentación oficial de workflows de Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Contenido

`src/data/content.ts` mantiene cursos, temas y guías reutilizables. Cada guía tiene identificador estable, cursos asociados, palabras clave, explicación, ejemplo y resultado en LaTeX, procedimientos por familia, referencias y limitaciones. Los pasos contienen texto, identificadores de teclas y una pantalla opcional. No se almacena HTML educativo.

- **Curso:** agregá una entrada a `courses` con código, nombre y enlace verificados en el [catálogo de la Escuela de Matemática](https://tecdigital.tec.ac.cr/dotlrn/classes/MA/one-community-type). Asociá guías mediante su campo `courses`. Las asociaciones son de apoyo temático y no sustituyen el programa vigente.
- **Guía:** agregá una entrada a `guides` y reutilizala en los cursos pertinentes. Definí los tres procedimientos. Usá `supported: false` cuando no haya función directa, explicá el motivo y documentá una alternativa si existe. No publiques pasos pendientes de verificar.
- **Modelo:** agregalo a su familia en `src/data/calculators.ts`; la lista de modelos se deriva de ella. Comprobá `solar`, etiquetas y diferencias físicas en `getKeyLabel()` y el componente `Calculator`. Cuando cambie un procedimiento, agregá una entrada en `modelOverrides` usando el identificador exacto del modelo, por ejemplo `fx-570LA-PLUS`. Un override sustituye el procedimiento completo de la familia.
- **Teclas SVG:** cada archivo en `public/calculators/` contiene grupos `key-*` y la región `display`. Referenciá únicamente teclas existentes, por ejemplo `['key-shift', 'key-divide', 'key-3', 'key-equals']`. `Calculator` prefija los IDs por instancia y resalta las teclas indicadas. Las teclas sirven para ubicar los controles; el texto explica su orden, repeticiones y selecciones de menú.

## Verificación y contribuciones

Antes de publicar una guía, verificá el procedimiento en el manual oficial del modelo, el ejemplo matemático por un método independiente, dimensiones máximas, unidad angular, parámetros y posibles variantes regionales. Registrá enlaces a la sección utilizada. Priorizá los modelos latinoamericanos y distinguí la comprobación documental de una prueba física. Las guías actuales se contrastaron con documentación oficial; no se probaron en equipos físicos.

Probá selección y persistencia, búsqueda con y sin resultados, cambio de modelo desde una guía, enlaces directos sin preferencia guardada, ambos temas y la opción del sistema. Recorré los controles con teclado y comprobá tamaños móviles sin desbordamiento. Verificá que cada `keys` exista en el SVG de su familia y que KaTeX no produzca errores.

Mantené cambios pequeños y commits por responsabilidad. Evitá dependencias sin necesidad concreta, contenido duplicado, guías vacías y afirmaciones de compatibilidad sin fuente. No versionés artefactos de compilación, capturas de desarrollo ni scripts temporales de comprobación. Las funciones disponibles y las permitidas en evaluaciones pueden diferir: cada estudiante debe consultar con su docente.
