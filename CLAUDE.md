# wi-components

Librería Angular de UI de Wiloc. Publica `@wldeveloperapps/ui` (`projects/components`) y el servidor MCP `@wldeveloperapps/ui-mcp` (`packages/wiloc-ui-mcp`). Spartan Brain es una dependencia interna; la API pública es `Wi*`.

El detalle de arquitectura, tokens, publicación y checklists está en `README.md`. Léelo por secciones cuando lo necesites.

## Estructura

- `projects/components/<entry>/`: un entry point secundario por dominio (`core`, `button`, `forms`, `overlays`, `navigation`, `data-display`, `icon`, `icon/heroicons`).
- `packages/wiloc-ui-mcp/src/`: catálogo/registry del MCP (`catalog.ts`, `docs.ts`).
- `apps/e2e-consumer/`: workspace Angular separado que consume el `.tgz`, no el source.
- `docs/coverage-inventory.md`: demanda y estado de cada componente.
- `scripts/generate-heroicons.mjs`: iconos oficiales (`pnpm generate:icons`).

## Comandos

- `pnpm lint` / `pnpm lint:fix` / `pnpm format`
- `pnpm test` (Vitest) · `pnpm test:mcp`
- `pnpm build:lib` · `pnpm build:mcp`
- `pnpm storybook` (http://localhost:6006)
- `pnpm e2e-consumer:sync` → `pnpm e2e-consumer:build` / `pnpm e2e-consumer:e2e`: prueba del paquete empaquetado

Antes de dar por terminado un cambio en `projects/components`, deben pasar `pnpm lint`, `pnpm test` y `pnpm build:lib`.

## Reglas clave

- No exponer tipos ni APIs de Spartan en la API pública ni en el MCP.
- Componente público nuevo o modificado: tests + stories + export en su entry point + registry del MCP + `docs/coverage-inventory.md`.
- Tokens semánticos `--wi-color-*`; dark mode con `.wi-dark`; clases Tailwind estáticas.
- SSR-safe, zoneless, accesible por teclado.
- No editar a mano `apps/e2e-consumer/package.json` (lo reescribe `e2e-consumer:sync`).
- No ejecutar `pnpm publish` ni crear tags `v*` salvo petición explícita (usar la skill `wi-release`).

Las reglas por tema están en `.claude/rules/` y los flujos (nuevo componente, stories, release) en `.claude/skills/`.
