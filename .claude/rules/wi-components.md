---
description: Índice always-on de @wldeveloperapps/ui — hard constraints; detalle en skills
---

# `@wldeveloperapps/ui` — índice

Librería Angular (`projects/components`), paquete `@wldeveloperapps/ui`. Spartan = interno; API pública = Wi.

## Hard constraints

- No exponer tipos/APIs de Spartan en la API pública.
- No wrappers sin valor; no lógica de negocio de producto.
- Las capturas, mockups y referencias visuales definen el diseño, no el contenido. No hardcodear datos, textos de producto, rutas, permisos, acciones ni estados de negocio; la aplicación consumidora debe proporcionarlos mediante inputs, outputs, modelos tipados, content projection o templates..
- Angular moderno: standalone, `input`/`output`/`model`/`signal`/`computed`; sin `any`.
- Tokens semánticos (`bg-primary`, …); no clases Tailwind dinámicas (`bg-${x}`).
- SSR-safe y zoneless; a11y (teclado + nombre accesible).
- Forms: CVA / `FormValueControl` solo en controles reales.
- Imports públicos `@wldeveloperapps/ui/{entry}`; entry points por dominio.
- Componente nuevo: tests + Storybook + MCP registry + inventario.

## Skills (cargar al trabajar el tema)

| Tema                             | Skill               |
| -------------------------------- | ------------------- |
| Guía completa / nuevo componente | `wi-components`     |
| Stories / actions                | `storybook`         |
| Angular moderno                  | `angular-developer` |
| Spartan Brain/Helm               | `spartan`           |
| Versión, tag y publicación       | `wi-release`        |

Rules por archivo (no always-on): `naming-conventions`, `theming-dark-mode`, `responsive`, `component-unit-tests`, `angular-library-structure`, `code-quality`, `wiloc-ui-mcp`.

## Entrega mínima

Implementación usable + tests Vitest + stories (skill `storybook`) + export entry point + MCP + sin breaking changes accidentales.
