# Snake

Minimal classic Snake built as a dependency-free static browser app.

## Run locally

From the repo root:

```bash
python3 -m http.server 8000
```

Then open:

`http://localhost:8000`

## Files

- `index.html`: page shell and controls
- `styles.css`: minimal styling
- `gameLogic.js`: deterministic game rules
- `main.js`: rendering, timer loop, and input wiring

## Manual verification checklist

- Start begins the game and the snake moves one cell per tick.
- Arrow keys and WASD change direction, and direct reversal is blocked.
- Food increases score and grows the snake by one segment.
- Hitting a wall ends the game.
- Hitting the snake's own body ends the game.
- Pause stops movement, and Start resumes.
- Restart returns score, snake, and food to a fresh state.

## Notes

- No automated tests were added because this repo did not include an existing JavaScript test runner or Node-based tooling.
