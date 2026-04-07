# Snake

Minimal classic Snake built as a dependency-free static browser app.

## Run as a macOS desktop app

If the app has already been installed, launch it any of these ways:

```bash
open -a /Applications/Snake.app
```

Or open `Snake` from the `Applications` folder or Spotlight.

For a first-time install from the repo root:

```bash
CLANG_MODULE_CACHE_PATH="$(pwd)/.build/clang-module-cache" \
swiftc -parse-as-library Sources/SnakeDesktop/main.swift \
  -o SnakeDesktopApp \
  -framework AppKit \
  -framework SwiftUI \
  -framework WebKit

mkdir -p "/Applications/Snake.app/Contents/MacOS" "/Applications/Snake.app/Contents/Resources"
cp "SnakeDesktopApp" "/Applications/Snake.app/Contents/MacOS/Snake"
chmod +x "/Applications/Snake.app/Contents/MacOS/Snake"
cp "macos/Info.plist" "/Applications/Snake.app/Contents/Info.plist"
cp "Sources/SnakeDesktop/Resources/index.html" "/Applications/Snake.app/Contents/Resources/index.html"
cp "Sources/SnakeDesktop/Resources/styles.css" "/Applications/Snake.app/Contents/Resources/styles.css"
cp "Sources/SnakeDesktop/Resources/gameLogic.js" "/Applications/Snake.app/Contents/Resources/gameLogic.js"
cp "Sources/SnakeDesktop/Resources/main.js" "/Applications/Snake.app/Contents/Resources/main.js"

open -a /Applications/Snake.app
```

To rebuild and launch it directly from the repo without installing:

```bash
CLANG_MODULE_CACHE_PATH="$(pwd)/.build/clang-module-cache" \
swiftc -parse-as-library Sources/SnakeDesktop/main.swift \
  -o SnakeDesktopApp \
  -framework AppKit \
  -framework SwiftUI \
  -framework WebKit

./SnakeDesktopApp
```

The desktop app opens a native macOS window and embeds the game with `WKWebView`.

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
- `Package.swift`: macOS desktop app package
- `Sources/SnakeDesktop/main.swift`: native macOS window and web view host
- `Sources/SnakeDesktop/Resources/`: bundled web assets for the desktop app

## Manual verification checklist

- Start begins the game and the snake moves one cell per tick.
- Arrow keys and WASD change direction, and direct reversal is blocked.
- Food increases score and grows the snake by one segment.
- Crossing a boundary wraps the snake to the opposite side.
- Hitting the snake's own body ends the game.
- Pause stops movement, and Start resumes.
- Restart returns score, snake, and food to a fresh state.

## Notes

- No automated tests were added because this repo did not include an existing JavaScript test runner or Node-based tooling.
