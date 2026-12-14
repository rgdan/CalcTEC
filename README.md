<div align="center">

# CalcTEC

**Matemática, tecla por tecla.**

Guías de calculadora para los cursos de matemática del TEC, en español costarricense.

[Abrir CalcTEC](https://rgdan.github.io/CalcTEC/) · [Aportar una guía](#aportar-contenido)

[![Tres generaciones de calculadoras Casio en CalcTEC](public/og.png)](https://rgdan.github.io/CalcTEC/)

</div>

## Elegí la calculadora, después el curso

Buscá una operación y avanzá con **Anterior / Siguiente**. Cada paso muestra una vista ampliada de la pantalla y resalta las teclas en la calculadora. El modo y el formato de entrada aparecen antes de empezar.

| Calculadora   | Familia                  |
| :------------ | :----------------------- |
| **Azulita**   | ES PLUS, primera edición |
| **Blanquita** | ClassWiz X / EX          |
| **Negrita**   | ClassWiz CW              |

La elección es por familia: no hace falta seleccionar un submodelo. Las carcasas, teclados y controles 3D de Azulita y Blanquita siguen las referencias de la fx-991ES PLUS y la fx-570EX. Las etiquetas y algunos menús pueden variar entre versiones regionales.

## Ejecutar en tu equipo

Necesitás **Node.js 24** y npm.

```sh
npm ci
npm run dev
```

Para comprobar la versión de producción:

```sh
npm run build
npm run preview
```

El build comprueba TypeScript, prepara las expresiones con KaTeX y genera `dist/`.

## Qué hay debajo

| Parte        | Implementación                                                |
| :----------- | :------------------------------------------------------------ |
| Interfaz     | React, TypeScript y CSS                                       |
| Compilación  | Vite; sitio estático con rutas hash                           |
| Calculadoras | Three.js; carcasas y teclas extruidas desde los contornos SVG |
| Movimiento   | GSAP; renderizado bajo demanda, sin giro continuo             |
| Fórmulas     | HTML y MathML generados con KaTeX durante el build            |
| Tipografía   | Instrument Sans, alojada localmente con licencia OFL          |

**Sin WebGL o con movimiento reducido**, se muestran los SVG con las mismas teclas resaltadas. La navegación no usa servicios externos. La familia y el tema se guardan en el navegador; con almacenamiento bloqueado, siguen funcionando durante la visita.

## Dónde cambiar cada cosa

```text
src/
├── App.tsx                     Rutas, preferencias y selección
├── styles.css                  Entrada a las hojas de estilo
├── styles/                     Base, catálogo, guías y adaptación móvil
├── data/
│   ├── calculators.ts          Familias y etiquetas de teclas
│   └── content.ts              Cursos, modos, pasos y pantallas
└── components/
    ├── CourseBrowser.tsx       Búsqueda de cursos y operaciones
    ├── GuidePage.tsx           Recorrido, pantalla y teclas de cada paso
    ├── Calculator.tsx          SVG y contenido de la pantalla
    ├── calculator-screen.ts    Selección del renderizador de pantalla
    ├── calculator-screen/
    │   ├── es-plus.ts          Pantallas propias de Azulita
    │   ├── classwiz-x.ts       Pantallas propias de Blanquita
    │   ├── classwiz-cw.ts      Pantallas propias de Negrita
    │   └── …                  Dibujos compartidos y menús exclusivos de EX
    ├── calculator-models/
    │   ├── es-plus.ts          SVG, carcasa y posición 3D de Azulita
    │   ├── classwiz-x.ts       SVG, carcasa y posición 3D de Blanquita
    │   └── classwiz-cw.ts      SVG, carcasa y posición 3D de Negrita
    ├── Calculator3D.tsx        Ciclo de vida y alternativa sin WebGL
    └── calculator3d/
        ├── scene.ts           Cámara, interacción y renderizado
        └── mesh.ts            Geometría, materiales y texturas

public/
├── calculators/                Teclados y contornos compartidos por SVG y 3D
├── favicon.svg                 Icono de calculadora
└── og.png                      Imagen para enlaces compartidos y este README
```

## Aportar contenido

<details>
<summary><strong>Agregar un curso</strong></summary>

Agregá una entrada a `courses` en [`src/data/content.ts`](src/data/content.ts), con código, nombre y enlace verificados en el [catálogo de la Escuela de Matemática](https://tecdigital.tec.ac.cr/dotlrn/classes/MA/one-community-type). Asociá las guías mediante su campo `courses`.

Las asociaciones son de apoyo temático y no sustituyen el programa vigente.

</details>

<details>
<summary><strong>Escribir o corregir una guía</strong></summary>

Cada guía incluye ejemplo, resultado en LaTeX, modo y formato de entrada, pantalla después de cada paso, procedimientos para las tres familias, referencias oficiales y limitaciones. Reutilizá su identificador para asociarla a varios cursos.

Verificá los pasos en los manuales de Casio y comprobá el ejemplo por un método independiente. Incluí las diferencias regionales en los pasos o en la nota de la familia correspondiente, para que se puedan consultar sin elegir un submodelo. No publiques pasos pendientes de verificar.

Si una familia no tiene la función, usá `supported: false`, explicá el motivo y documentá una alternativa cuando exista.

</details>

<details>
<summary><strong>Modificar una calculadora</strong></summary>

Los archivos de [`public/calculators/`](public/calculators/) son la fuente común para la ilustración y la geometría 3D. Conservá los grupos `data-key`, los identificadores `key-*`, la región `display` y el grupo `display-content`.

Cada superficie de tecla lleva `class="key-cap"`; admite rectángulos, círculos y trazados. El contorno de la carcasa usa `data-case="outline"`. Así, los cambios de silueta y controles se reflejan en ambos modos de renderizado.

Para cambiar colores de materiales, profundidad de carcasa o teclas, orientación y encuadre 3D, editá el archivo de la familia en [`src/components/calculator-models/`](src/components/calculator-models/). La cámara, los controles y la liberación de recursos siguen en el motor común `calculator3d/`.

Para corregir una pantalla, empezá por el archivo de esa familia en [`src/components/calculator-screen/`](src/components/calculator-screen/). Los menús de distribución y matrices fotografiados en EX pertenecen a Blanquita y no se reutilizan automáticamente en las otras dos. Los archivos de dibujo compartidos sirven para expresiones y plantillas con el mismo formato; una diferencia de modelo se resuelve en su renderizador, sin agregar condiciones de familia al dibujo común. Los pasos, teclas y datos del ejemplo siguen en `content.ts`.

</details>

### Antes de publicar

- Compilar con `npm run build`.
- Recorrer selección, búsqueda, pasos y cambio de calculadora desde una guía.
- Comprobar claro, oscuro, teclado y pantallas móviles.
- Revisar el modo sin WebGL y la preferencia de movimiento reducido.
- Confirmar que las teclas referidas existen y que las fórmulas se renderizan correctamente.

Mantené los commits por responsabilidad. No versionés `dist/`, especificaciones de implementación, capturas de desarrollo ni scripts temporales.

## Publicación

Los cambios enviados a `main` activan el [workflow de GitHub Pages](.github/workflows/deploy.yml): instalación limpia, build y despliegue. También se puede ejecutar desde **Actions**.

En un repositorio nuevo, configurá **Settings → Pages → Build and deployment → Source: GitHub Actions** y permití que el entorno `github-pages` despliegue desde `main`. Vite usa rutas relativas para funcionar bajo `/CalcTEC/`.

---

CalcTEC no tiene asociación con el Tecnológico de Costa Rica (TEC) ni con Casio. Las calculadoras son ilustraciones de referencia, no emuladores. Los procedimientos se contrastan con documentación oficial; no se han probado en equipos físicos. Confirmá con tu docente qué funciones y calculadoras se permiten en cada evaluación.
