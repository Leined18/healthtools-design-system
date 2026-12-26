# healthtools-design-system

Sistema de diseño de HealthTools: **tokens** (color, tipografía, espaciado, radios, sombras, movimiento) y una
**base** accesible común para el portal y todas las apps. Belleza = claridad + consistencia + espacio en blanco.

Forma parte de [VitaTools](https://github.com/Leined18/VitaTools) (ADR-004).

## Uso

```bash
npm install github:Leined18/healthtools-design-system#<commit>
```

En `angular.json`, antes de los estilos propios:

```json
"styles": [
  "node_modules/@healthtools/design-system/css/fonts.css",
  "node_modules/@healthtools/design-system/css/tokens.css",
  "node_modules/@healthtools/design-system/css/base.css",
  "src/styles.css"
]
```

Y en el CSS de la app, siempre tokens semánticos, nunca colores a mano:

```css
.card {
  padding: var(--ht-space-4);
  color: var(--ht-color-text);
  background: var(--ht-color-surface);
  border: 1px solid var(--ht-color-border);
  border-radius: var(--ht-radius-md);
  box-shadow: var(--ht-shadow-md);
}
```

## Tokens

| Grupo | Tokens | Notas |
|---|---|---|
| Superficies y texto | `--ht-color-bg`, `-surface`, `-surface-muted`, `-text`, `-text-muted`, `-text-on-primary`, `-border`, `-backdrop` | `-backdrop` es el velo tras un diálogo |
| Marca | `--ht-color-primary`, `-primary-strong`, `-primary-soft`, `-brand-deep` | `primary-soft` (salvia) es el tono dominante; `primary` (verde tinta) para enlaces y controles |
| Acento | `--ht-color-accent`, `-accent-strong`, `-text-on-accent` | Arcilla, **solo** para la acción principal de cada pantalla |
| Estados | `--ht-color-danger`, `-warning`, `-success` (+ `-soft` y `-border`) | El texto de estado va sobre su `-soft` |
| Tipografía | `--ht-font-display`, `--ht-font-sans`, `--ht-text-xs` … `--ht-text-3xl`, `--ht-text-display`, `--ht-weight-*`, `--ht-leading-*`, `--ht-tracking-display` | Bricolage Grotesque en titulares, Figtree en el texto |
| Espaciado | `--ht-space-1` (4 px) … `--ht-space-8` (64 px) | |
| Forma | `--ht-radius-sm/md/lg/full`, `--ht-shadow-sm/md/lg`, `--ht-focus-ring` | |
| Movimiento | `--ht-duration-fast/normal`, `--ht-ease` | Se ponen a 0 con "reducir movimiento" |
| Accesibilidad | `--ht-target-min` (44 px) | Tamaño mínimo de botones y enlaces táctiles |

La paleta base (`--ht-sage-*`, `--ht-green-ink-*`, `--ht-clay-*`, …) solo sirve para definir los semánticos.

## Temas

Cada app puede tener su ambiente sin cambiar su CSS: un tema solo da otros valores a los mismos tokens.
Se carga en `angular.json` **justo después** de `tokens.css`:

| Tema | Archivo | Para | Ambiente |
|---|---|---|---|
| Claro | (ninguno) | por defecto | Blanco y salvia, acento arcilla |
| Atardecer | `css/themes/atardecer.css` | portal | Noche violeta, brillo cálido, cristal; acento blanco |
| Bosque | `css/themes/bosque.css` | biomagnetismo | Verde bosque, arena y crema |

Los temas oscuros añaden `--ht-gradient-brand` (solo para palabras destacadas de un titular) y
`--ht-glass-bg`, `--ht-glass-border`, `--ht-glass-blur` para superficies de cristal. `npm test` comprueba el
contraste AA de todas las parejas en cada tema.

## Fuentes

`fonts.css` carga Bricolage Grotesque y Figtree **desde el propio paquete** (woff2 variables, unos 60 KB en
total, solo latín). No se usa Google Fonts: así ninguna visita envía su IP a terceros (RGPD). Licencia SIL OFL
1.1 en `css/fonts/`.

`base.css` añade tipografía (titulares `h1`–`h3` en la fuente display), foco visible, textos de ayuda legibles, diálogos y controles nativos con los colores del tema, `.ht-skip-link`, `.ht-visually-hidden` y respeta
`prefers-reduced-motion`.

## Accesibilidad

`npm test` comprueba que todas las parejas de texto y fondo cumplen **WCAG 2.2 AA** (4,5:1) y la CI lo
ejecuta en cada cambio. Si añades un color, añade su pareja en `scripts/check-contrast.mjs`.

## Versiones

Cambios compatibles (tokens nuevos) suben la versión menor; renombrar o quitar un token es un cambio mayor y
hay que actualizar el portal y las apps a la vez.
