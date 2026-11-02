---
description: Mantener el MCP de @wldeveloperapps/ui al crear o modificar componentes públicos
paths:
  - 'projects/components/**/*.ts'
  - 'projects/components/**/*.html'
  - 'packages/wiloc-ui-mcp/**/*'
---

# MCP de @wldeveloperapps/ui

Cada componente **público** debe quedar reflejado en el servidor MCP (`@wldeveloperapps/ui-mcp`) para que las apps consumidoras usen la API correcta vía agentes (Cursor), no Spartan ni rutas internas.

## Obligatorio al crear o cambiar un componente público

1. Añadir o actualizar la entrada en el **registry** del MCP (nombre, selector, entry point, API).
2. Documentar solo la **API pública**: inputs, outputs, tipos exportados, variantes, ejemplo de uso.
3. Incluir el import canónico (`@wldeveloperapps/ui/...`), nunca rutas `src/lib/...` ni paquetes Spartan.
4. Si cambia un input/output/selector/entry point: actualizar registry y marcar breaking change si aplica.
5. No dar por cerrado el componente sin actualizar el MCP (o dejar explícito que el registry queda pendiente).
6. Al tocar la API pública, actualiza limits y requires en la misma ficha. No los dejes para después.

## Metadatos mínimos por componente

```text
name          # kebab-case: button
selector      # wi-button
entryPoint    # @wldeveloperapps/ui/button
exports       # WiButtonComponent, WiButtonVariant, …
inputs        # name, type, default, description
outputs       # name, type, description
variants      # si aplica
keyboard      # teclas relevantes
a11yNotes     # nombre accesible, ARIA, foco
limits        # qué no acepta; mínimo 1 frase
requires      # providers, CSS e iconos previos; si no hay, una frase que lo diga
example       # snippet mínimo válido
status        # stable | experimental | deprecated
```

## Tools del MCP (contrato)

| Tool        | Uso                                                                                  |
| ----------- | ------------------------------------------------------------------------------------ |
| `wi_list`   | Listar componentes / patterns / entry points                                         |
| `wi_search` | Búsqueda fuzzy                                                                       |
| `wi_view`   | API + ejemplos + a11y de un componente                                               |
| `wi_docs`   | Temas: instalación, tokens, dark mode, SSR                                           |
| `wi_usage`  | Snippet canónico de import y template                                                |
| `wi_audit`  | Detectar uso de Spartan donde debería usarse `@wldeveloperapps/ui` (no implementado) |

Toda tool del catálogo es de solo lectura: `annotations.readOnlyHint: true` (y `openWorldHint: false`). Sin `readOnlyHint`, Cursor la oculta en modo Ask.

## Prohibido en el MCP

- Exponer tipos o APIs de Spartan.
- Documentar implementaciones internas no exportadas.
- Inventar variantes o inputs no existentes en el código.
- Apuntar a Storybook o al monorepo como sustituto del registry tipado.

## Apps consumidoras

El MCP se configura en la app (`.cursor/mcp.json`), no dentro de `@wldeveloperapps/ui`. Ver sección **MCP** del README raíz.
