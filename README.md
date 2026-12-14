# Eonfall · Compendio

Web en React (Vite + TypeScript), solo informativa: muestra lo que está en el juego, leído en vivo del backend (rutas públicas de `game-data`). No edita nada.

- **Contenido:** tabla de poder (todas las formas, ordenable, con vida y poder a cualquier nivel), fichas de especies, habilidades, tabla de tipos, enemigos de cada región de las Tierras Indómitas, objetos y huevos con sus íconos.
- Lo que todavía no existe en el juego (raids, jefes) aparece acá cuando se implemente en los datos.

## Cómo levantarla

1. Backend prendido (`cd eonfall-server && npm run start:dev`).
2. `cd eonfall-wiki && npm install && npm run dev`
3. Abrir http://127.0.0.1:5174

## Cómo funciona

- El servidor de Vite hace de proxy: `/api/*` → `http://localhost:3000/v1/*`.
- Escucha solo en 127.0.0.1 (desarrollo local).
- Los íconos se sirven desde `eonfall-client/Assets/_Project/Resources/Icons` (primero el PNG propio, después el generado).
- Las fórmulas de vida y daño son copia de `CombatMath.cs` (en `src/game.ts`): si cambian en el juego, cambiarlas acá. El "poder" es un índice para comparar: √(vida máx × defensa) × ataque × (1 + nivel/50) / 100.
- Nombres de regiones, anillos y conductas: `src/game.ts`.

`npm test` corre los tests de las fórmulas; `npm run typecheck` revisa los tipos.
