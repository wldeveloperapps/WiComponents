---
description: Estructura y responsabilidades de la workspace y la librería Angular
paths:
  - 'package.json'
  - 'angular.json'
  - 'projects/components/**'
---

# Estructura de la librería Angular

- Este repositorio contiene una workspace Angular y una librería publicable.
- La librería se encuentra en `projects/components`.
- El código fuente público debe exponerse mediante `projects/components/src/public-api.ts`.
- La compilación debe realizarse con `ng build components`.
- El resultado publicable se genera en `dist/components`.
- No publicar la raíz de la workspace en npm.
- No ejecutar `npm publish` desde la raíz.
- Publicar únicamente el contenido generado dentro de `dist/components`.
- Mantener Angular y Angular Common como `peerDependencies` del paquete publicado.
- Mantener herramientas como ESLint, Prettier, Husky y ng-packagr como dependencias de desarrollo de la raíz.
- No mover configuraciones generales dentro de la carpeta de la librería.
- Antes de modificar nombres o rutas, consultar `angular.json` y `ng-package.json`.

## Entry points secundarios e imports cruzados (obligatorio)

Los dominios viven en carpetas con `ng-package.json` (`button/`, `icon/`, `forms/`, …) y se importan como `@wldeveloperapps/ui/{entry}`.

### Layout interno de un entry multi-componente

En entries con varios componentes (`forms`, `overlays`, `data-display`, `navigation`, …), cada componente vive en su subcarpeta bajo `src/`:

```text
overlays/src/
  public-api.ts
  wi-overlays.i18n.ts          # shared del entry (si aplica)
  tooltip/
  dialog/
  speed-dial/
    wi-speed-dial.component.ts
    wi-speed-dial.types.ts
    wi-speed-dial.stories.ts
```

- `public-api.ts` reexporta desde `./{componente}/…`.
- Stories y CSS del componente van en la misma subcarpeta.
- Shared del entry (i18n, tokens cruzados) puede quedar en `src/` raíz.
- Entries de un solo componente (`button`, …) pueden seguir planos en `src/`.

### Imports entre entry points

Dentro de la librería, **no** usar rutas relativas a otro entry (`../../icon/src/...`). Usar siempre el subpath público:

```ts
import { WiIconComponent } from '@wldeveloperapps/ui/icon';
```

Las rutas relativas rompen `ng build components` (`TS6059` / `rootDir` del secondary entry).

### `exports` en el `package.json` fuente

Storybook (Vite) resuelve `@wldeveloperapps/ui/icon` contra [`projects/components/package.json`](projects/components/package.json). Si el subpath no está en `exports`, falla con:

`"./icon" is not exported ... from package .../projects/components`

Al **crear un entry point nuevo** o al **añadir un subpath** (`./icon/heroicons`, etc.):

1. Añadir la clave en `exports` del `package.json` **fuente** apuntando a `src/public-api.ts`.
2. Añadir el alias equivalente en [`projects/components/.storybook/main.ts`](projects/components/.storybook/main.ts) (`viteFinal` → `resolve.alias`). El alias más específico (`icon/heroicons`) va **antes** que el genérico (`icon`).
3. Añadir el path en el `tsconfig.json` raíz (`compilerOptions.paths`).
4. Verificar con `pnpm build:lib` / `ng build components`: ng-packagr **reescribe** esos `exports` en `dist/components/package.json` hacia FESM/DTS (correcto para publicar).
5. Verificar Storybook (`pnpm storybook`): sin error de `vite-resolve` / exports.

Ejemplo de entrada fuente (desarrollo / Storybook):

```json
"./icon": {
  "types": "./icon/src/public-api.ts",
  "default": "./icon/src/public-api.ts"
}
```

### Checklist rápido

- [ ] Import cruzado vía `@wldeveloperapps/ui/{entry}`, no relativo
- [ ] `exports` en `projects/components/package.json`
- [ ] Alias en `.storybook/main.ts`
- [ ] Path en `tsconfig.json`
- [ ] `ng build components` OK
- [ ] Storybook resuelve el entry sin overlay de Vite
