---
description: Obligatorio crear tests unitarios Vitest al crear o modificar componentes públicos de @wldeveloperapps/ui
paths:
  - 'projects/components/**/*.ts'
  - 'projects/components/**/*.html'
---

# Tests unitarios de componentes

Al **crear** o **cambiar la API/comportamiento** de un componente público, los tests unitarios forman parte del entregable. No dar por cerrado el componente sin `*.spec.ts`.

## Runner

- Usar **Vitest** vía `pnpm test` / `ng test` (`@angular/build:unit-test`).
- No introducir Jest ni Karma.
- API de testing Angular: `TestBed`, `ComponentFixture`, `fixture.componentRef.setInput(...)`.
- Globals de Vitest (`describe`, `it`, `expect`) ya tipados en `tsconfig.spec.json`.

## Ubicación y nombre

Con entry points secundarios (`button/`, `icon/`, …), colocar el spec bajo `src/{name}/` e importar el componente del entry point (necesario para que Vitest/`@angular/build:unit-test` midan coverage correctamente):

```text
button/src/wi-button.component.ts
src/button/wi-button.component.spec.ts
```

```ts
import { WiButtonComponent } from '../../button/src/wi-button.component';
```

## Mínimo obligatorio por componente

Cubrir al menos:

1. Render por defecto (selector/host, valores default de inputs).
2. Cada input público con efecto observable (variantes, tamaño, flags).
3. Estados `disabled` / `loading` (o equivalentes) y atributos ARIA relevantes.
4. Outputs / eventos emitidos cuando existan.
5. Nombre accesible cuando el control sea interactivo (p. ej. `aria-label` en icon-only).
6. Construcción SSR-safe: `detectChanges()` sin APIs de browser en init.

## Patrón

```ts
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WiButtonComponent } from './wi-button.component';

describe('WiButtonComponent', () => {
  let fixture: ComponentFixture<WiButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WiButtonComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(WiButtonComponent);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('applies variant classes', () => {
    fixture.componentRef.setInput('variant', 'danger');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button').className).toContain('bg-error');
  });
});
```

## Checklist antes de cerrar

- [ ] Existe `src/{name}/wi-{name}.component.spec.ts` (importando desde el entry point).
- [ ] Cubre defaults, inputs con efecto y estados críticos.
- [ ] No usa `any` ni depende de Spartan en el spec.
- [ ] Providers necesarios (p. ej. `provideWiIcons`) están en el `TestBed` del spec.
- [ ] `pnpm test` pasa para el componente tocado.
- [ ] Si aplica, `pnpm test:coverage` refleja el entry point (button/icon).

## Fuera de alcance de este rule

- Stories de Storybook (obligatorias aparte; no sustituyen unitarios).
- E2E Playwright (overlays/flujos complejos; no sustituyen unitarios).
- Tests de interacción de historias vía `@storybook/addon-vitest` (complementarios).
