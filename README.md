# ¿Y Ahora Cómo Pago?

Juego narrativo 2D en español sobre los riesgos de "compra ahora, paga después". Vives un mes con $8,000 pesos en una colonia mexicana y decides cómo pagar: de contado, ahorrando, esperando o a plazos. Los pagos se cobran solos, se acumulan, y tus decisiones llevan a uno de cinco finales.

## Desarrollo

```bash
npm install
npm run dev      # servidor local
npm run build    # genera dist/index.html (un solo archivo)
```

Cada push a `main` se publica automáticamente en GitHub Pages (`.github/workflows/deploy.yml`).

## Estructura

- `src/game/scenarios.ts`: los escenarios del mes (agregar uno = agregar un objeto)
- `src/game/engine.ts`: simulación financiera, calendario de pagos, atrasos, finales
- `src/game/endings.ts`: los cinco finales
- `src/components/`: ilustraciones SVG, personajes e interfaz

Las marcas del juego (PagaLuego, Abonito, LanaYa, Moda Total) son ficticias.
