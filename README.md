# Antigravity Custom Theme Mod, Tawa Rust Edition

English | [Tiếng Việt](README.vi.md)

This tool adds animated backdrops, a custom boot screen, and prebaked frosted glass to Antigravity without modifying the application archive (`app.asar`). Two native Rust executables (`agy-theme.exe` and `agy-theme-daemon.exe`) replace the earlier Node.js daemon, Python bundler, and VBS launcher. The daemon holds under 2 MB of RAM and serves media on demand over local HTTP.

![Antigravity Custom Theme demo](docs/demo.webp)

> This fork builds on [furinamikuvn/antigravity-custom-theme-mod](https://github.com/furinamikuvn/antigravity-custom-theme-mod) (MIT License) and [antigravity-custom-theme-skill](https://github.com/giakiet22102006/antigravity-custom-theme-skill) (MIT License). The theme set ports 12 live ASCII scenes and 5 atmosphere styles from [0toshigami/claude-desktop-themes](https://github.com/0toshigami/claude-desktop-themes) (MIT License), 20 animated SVG scenes from [anthropics/claude-plugins-official (`theme-examples`)](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/theme-examples) (Apache 2.0 License), the 5-pass Schwarzschild WebGL2 black hole shader from [MoebiuS451/claude-desktop-event-horizon](https://github.com/MoebiuS451/claude-desktop-event-horizon) (MIT License), and 4 Discord themes from [NassCT/claudecord](https://github.com/NassCT/claudecord) (MIT License). Additional GPU shaders and scenery themes draw inspiration from [buildwithclaude.com/themes](https://buildwithclaude.com/themes) and [liquidglass.onemorethink.dev](https://liquidglass.onemorethink.dev/).

## Architecture

The mod separates injection from rendering so Antigravity updates do not break installed themes.

1. **Rust daemon and local HTTP media server (`src/daemon.rs`, `src/media.rs`, `agy-theme-daemon.exe`).**
   - The daemon compiles with `windows_subsystem = "windows"`, so it runs in the background with no console window and needs no Node.js, Python, or `wscript.exe`.
   - It reads Antigravity's `DevToolsActivePort` file, attaches only to matching app pages (`https://127.0.0.1:*`, `workbench`, `launchpad`), and ignores local dev servers (`http://127.0.0.1:*`).
   - It enables `Page.setBypassCSP({ enabled: true })`, skips `Runtime.enable` to avoid holding V8 heap references, and removes stale `Page.removeScriptToEvaluateOnNewDocument` registrations before reinjecting.
   - It starts a `std::net::TcpListener` on `127.0.0.1:47821` (or `AGY_MEDIA_PORT`) to serve `/assets/*` and `/user_media/*` in 64 KiB chunks with HTTP `Range 206` support, `Cache-Control: public, max-age=86400`, `/user_media_list`, `POST /upload` with streaming 64 KiB MD5 deduplication, and `POST /delete_media`.
   - It watches `dist/theme_payload.js` by `(modified, len)` to hot-reload on change. It saves user settings through `Runtime.addBinding` (`agySaveThemeConfig`) via atomic writes to `theme_config.json` and pushes delta sync updates (`skipSave: true`) across open windows.

2. **Runtime engine (`engine/core.js`) and Lazy HTTP bundler (`src/builder.rs`).**
   - `agy-theme.exe build` merges `themes/themes.json` and `engine/core.js` into `dist/theme_payload.js` (about 193 KB for 71 presets) and writes compacted lazy modules (`studio.js`, `boot.js`, `reveal.js`, `liquid.js`, `skins.js`). Only small SVGs and three Mali WOFF2 font subsets are inlined. Wallpapers, MP4 videos, animated SVG scenes, WebGL2 shaders, Canvas 2D scenes, icons, and audio load on demand from the local HTTP server.
   - `engine/core.js` keeps 0 global `:has()` selectors and 0 live `backdrop-filter: blur(...)` rules. It uses `ResizeObserver` instead of polling, revokes `blob:` URLs through an LRU cache, pauses `<video>` when `document.hidden` is true, and prebakes blurred panels on an offscreen canvas (`syncPrebakedGlass`).

## Themes and UI changes

This fork includes 71 themes and 71 one-click style packs. Every theme clips around Antigravity's embedded browser pane (`data-has-browser-hole="true"`).

1. **Liquid Glass WebGL2 (`engine/liquid.js`).**
   - Simulates a 3D convex lens with specular rims and spring-damped cursor physics in WebGL2.
   - Includes 3 packs: `Liquid Glass (WLOP)`, `Liquid Glass Prism` (default on fresh install), and `Liquid Glass Live` (video backdrop).

2. **12 live ASCII scenes (`engine/skins.js`).**
   - Ports the Canvas 2D renderer, scene kit, and all 12 scenes from [0toshigami/claude-desktop-themes](https://github.com/0toshigami/claude-desktop-themes): `Moonlit ASCII`, `Clawd ASCII`, `Cloud Drift ASCII` (light), `Honu Lagoon ASCII`, `Koi Pond ASCII`, `Jellyfish ASCII`, `Lantern Night ASCII`, `Fireflies ASCII`, `Neon Rain ASCII`, `Sakura Dusk ASCII`, `Snow Cabin ASCII`, and `Star Voyage ASCII`.
   - Softens the chat column during active threads, tracks sidebar width dynamically, and stops rendering when the window is hidden.

3. **5 CSS atmosphere themes (`engine/skins.js`).**
   - Includes `Terminal CRT`, `Sakura Blossom` (light), `Old Paper` (light), `Night Sea`, and `Sunset Cloud`.

4. **20 official animated SVG scenes (`themes/assets/claude-scenes/*.svg`).**
   - Generated directly from the 14 scene builders in `anthropics/claude-plugins-official/plugins/theme-examples`, preserving all CSS animations and `prefers-reduced-motion` rules.
   - 6 light scenes: `Halftone Dawn`, `Plotter Tide`, `Dither Dunes`, `Paper Garden`, `Honu Lagoon SVG`, and `Koi Mosaic`.
   - 14 dark scenes: `Halftone Dusk`, `Plotter Tide Night`, `Dither Dunes Night`, `Paper Garden Kraft`, `Night Reef`, `Snow Pines`, `Braille Stars`, `Block Clouds`, `Vector Range`, `Departure Board`, `Blueprint`, `Deep Water`, `Aurora`, and `Ember`.

5. **10 WebGL2 GPU shader themes (`engine/skins.js`).**
   - `Event Horizon` ports the 5-pass Schwarzschild RK4 geodesic ray-tracing pipeline from `MoebiuS451/claude-desktop-event-horizon`. It cycles through 5 camera angles (equatorial, inclined, polar, grazing, and eclipse), slows and reddens the disk under the pointer, and launches up to 4 spiraling matter streams on click. If a GPU lacks float framebuffer support, it falls back to a single-pass shader.
   - 9 more interactive WebGL2 shaders: `Blue Marble`, `Matrix Rain`, `FourFiveOne`, `Moebius`, `Aurora Curtains`, `Holo Damascus Dark`, `Holo Damascus Light` (light), `Cosmos`, and `Dark Fleet`.
   - The shader loop caps pixel ratio at `dpr <= 1.0`, requests `powerPreference: 'low-power'`, throttles frame pacing when the embedded browser is open, and pauses when hidden or when reduced motion is active.

6. **8 UI reskins and pixel or HUD scenes (`engine/skins.js`).**
   - 4 `Claudecord` themes (`Claudecord Ash`, `Claudecord Dark`, `Claudecord Onyx`, and `Claudecord Light`) port the Discord palettes, `#5865f2` blurple message borders, and left-bar embed code blocks from `NassCT/claudecord` in pure CSS.
   - 4 Canvas 2D scenes: `Pixel Office` (animated pixel developers walking between desks, server rack, and kitchen), `Pixel Cats` (night window room with 3 animated cats), `Cat Parade` (lantern street with 6 marching pixel cats), and `Bat Cave` (dark tactical HUD with a rotating 3D geometric bat emblem, live clock, radar sweep, and pulse graph).

7. **10 scenery and weather themes (`engine/skins.js`).**
   - Smooth Canvas 2D scenes: `Snowfall`, `Rainy Window`, `Paper Sunset`, `Garden` (light), `Starry Acropolis`, `Neon Tokyo`, `Marina Bay`, `Wired Dusk`, `Hive Night`, and `Sparks of Civilization`.
   - All Canvas 2D scenes clear the `[data-browser-hole]` rectangle every frame and drop to 15 FPS while the embedded browser is open.

8. **4 classic presets.**
   - `Gemini-chan Live`, `Furina Live`, `WLOP Cosmic`, and `Midnight Obsidian`.

9. **One-click style packs and browser-safe modal (`engine/studio.js`, `engine/core.js`).**
   - The Custom Theme Studio groups all 71 packs under 9 filter tabs: `All (71)`, `Claude Official (20)`, `GPU Shaders (10)`, `UI & Scenes (8)`, `Scenery (10)`, `Liquid Glass (3)`, `ASCII Live (12)`, `Atmosphere (5)`, and `Classic (3)`.
   - Studio cards use static CSS gradients instead of live SVG or WebGL thumbnails so opening and scrolling the modal stays fast. When Antigravity's embedded `WebContentsView` browser is open, the modal shifts into the remaining screen space so the browser pane never covers it.

10. **Full-window UI alignment (`engine/core.js`, `engine/liquid.js`, `engine/skins.js`).**
    - Rounds the floating sidebar, keeps the `Custom theme` button pinned directly above `Settings`, aligns the floating title bar and `22px` composer frame, styles the Overview panel (`.animate-overview-panel`) and floating Model or Usage menus (`.agy-overlay.surface-glass`), and keeps the native Settings dialog unblurred.

## Main capabilities

- **Separate static image and live video libraries.** Stores uploaded images and videos in separate lists, saves history automatically, previews entries inline, and deletes files from disk on request.
- **71 built-in presets.** Covers official animated SVGs, WebGL2 GPU shaders, Discord reskins, animated pixel and scenery canvases, Liquid Glass, live ASCII, CSS atmospheres, and classic video or image themes.
- **Sketch Bloom Reveal.** Extracts edges from the active image or video frame using a multi-channel edge filter with curve smoothing.
- **Boot HUD.** Displays a starfield startup sequence with 4 Arisu-Tawa voice clips that you can toggle or replay from the studio modal.
- **Custom greeting.** Renders random custom greeting lines on empty threads with the bundled offline Mali font.
- **Task completion voice.** Accepts multiple audio files (`.mp3`, `.wav`, `.ogg`, `.m4a`, `.aac`, `.flac`), plays one at random when a task ends, and releases the audio object immediately afterward.
- **Chat and avatar controls.** Customizes the composer border, chat bubbles, WebP-compressed user and agent avatars, background dimming, and prebaked glass blur.

## Requirements

- Antigravity running with Chrome DevTools Protocol enabled (`DevToolsActivePort`). Running `install` appends `--remote-debugging-port=0` to the Antigravity shortcut if missing.
- Running on Windows, macOS, or Linux requires only the release binaries in `target/release/` (`agy-theme.exe` and `agy-theme-daemon.exe`). Node.js and Python are not needed at runtime.
- A Rust toolchain (`cargo` and `rustc`) is required only when compiling from source.

## Install and run

### Quick start on Windows

Run `agy-theme.bat` from the repository root or from PowerShell:

```powershell
.\agy-theme.bat install
```

If the binaries do not exist in `target/release/`, `agy-theme.bat` runs `cargo build --release` first and then runs the requested command.

### Direct CLI and scripts

1. Compile the release binaries when building from source:

```powershell
cargo build --release
```

2. Build `dist/theme_payload.js` and the lazy modules:

```powershell
.\target\release\agy-theme.exe build
```

3. Register autostart and start the background daemon.

On Windows (PowerShell):

```powershell
powershell -ExecutionPolicy Bypass -File ".\scripts\install-win.ps1"
```

This script runs `agy-theme.exe install`. It adds `--remote-debugging-port=0` to the Antigravity shortcut if missing, registers the `AntigravityCustomTheme` Scheduled Task (with a Startup `.lnk` fallback if permissions are restricted), and removes the legacy `silent-start.vbs`.

On macOS or Linux (Bash):

```bash
bash scripts/install-unix.sh
```

This script supports `install` (LaunchAgent on macOS or `systemd --user` on Linux), `--foreground`, `stop`, `status`, and `uninstall`.

4. Check daemon status, memory use, and live CDP injection:

```powershell
.\target\release\agy-theme.exe status
.\target\release\agy-theme.exe verify
.\target\release\agy-theme.exe themes
```

A passing `verify` run prints `PASS` with `themeActive: true`, `hasSelectorCount: 0`, `hasLiveBlurRule: false`, `settingsTriggerPresent: true`, and `composerPresent: true`. Click `Custom theme` in the left sidebar inside Antigravity to open the studio modal.

## Uninstall

To stop the daemon, remove the Scheduled Task, LaunchAgent, or systemd service, and restore the default UI in open Antigravity windows:

```powershell
.\target\release\agy-theme.exe uninstall
```

## Measured performance

Benchmarked on the same Windows machine against a live Antigravity window (CDP port `53262`), comparing the legacy Node.js and Python stack against the Tawa Rust Edition:

| Metric | Legacy (Node.js and Python) | Tawa Rust Edition | Change |
| :--- | :--- | :--- | :--- |
| Daemon working set RAM | `63.06 MB` | `1.62 to 1.64 MB` | 38.5x lower |
| Daemon private memory | `86.42 MB` | `0.95 to 1.34 MB` | 64.5x to 90.9x lower |
| Initial `dist/theme_payload.js` | `1,786,039 bytes` (`1,744.2 KB`) | `285,252 bytes` (`278.6 KB`) | 6.26x smaller |
| Payload build time | Python script and Pillow | `1 ms` (`agy-theme.exe build`) | Sub-25 ms even at 71 themes |
| Active `<style>` size (`styleBytes`) | `53,020 bytes` | `22,610 bytes` | 57.4% smaller |
| Global CSS `:has()` rules | `7` | `0` (`hasSelectorCount: 0`) | Removed |
| Live `backdrop-filter: blur()` rules | `1` (`blur(10px)` on modal) | `0` (`hasLiveBlurRule: false`) | Removed |
| Sidebar `Custom theme` trigger | `settingsTriggerPresent: false` | `settingsTriggerPresent: true` | Fixed |
| `themes/user_media/` storage | `16` files (6 duplicate MP4s) | `10` files (`48.58 MB` reclaimed) | 0 duplicates |

## Directory layout

```text
.
├── src/
│   ├── lib.rs                 # agy_theme library and UTC timestamp helper
│   ├── main.rs                # agy-theme CLI (build, daemon, start, stop, status, install, uninstall, verify, themes)
│   ├── bin/daemon.rs          # Windowless background binary agy-theme-daemon
│   ├── builder.rs             # Lazy HTTP payload compiler (themes.json and core.js to dist/theme_payload.js)
│   ├── media.rs               # Pure std::net HTTP media server (Range 206, 64 KiB streaming MD5 upload, delete_media)
│   ├── daemon.rs              # CDP session loop, file watcher by (mtime, size), delta sync
│   ├── cdp.rs                 # HTTP /json discovery, Antigravity target filtering, evaluate_once, verify_live
│   ├── ws.rs                  # Pure Rust RFC 6455 WebSocket client (SHA-1 and 8 KiB masked frames)
│   ├── config.rs              # Atomic read and merge for theme_config.json, daemon.log rotation
│   ├── installer.rs           # Task Scheduler, shortcut CDP flag, LaunchAgent, and systemd setup
│   ├── md5.rs                 # Pure Rust RFC 1321 streaming MD5 (64 KiB chunks)
│   ├── paths.rs               # Root, DevToolsActivePort, and sibling binary resolution
│   └── sys.rs                 # Win32 and Unix PID, memory stats, working-set trim, detached spawn
├── tests/
│   └── integration_tests.rs   # 6 integration tests for CLI, builder, HTTP Range/upload/delete, CDP, config, and MD5
├── engine/
│   ├── core.js                # Runtime UI engine (0 :has(), 0 live blur, browser-hole clipping, modal avoidance)
│   ├── studio.js              # Custom Theme Studio modal and 71 one-click style packs (Lazy HTTP)
│   ├── liquid.js              # WebGL2 3D optical refraction and spring physics (Lazy HTTP)
│   ├── skins.js               # Live ASCII (12), Atmosphere (5), SVG backdrop, GPU Shaders (10), Claudecord (4), Pixel and Scenery (14)
│   ├── boot.js                # Starfield boot HUD and Arisu-Tawa voice playback (Lazy HTTP)
│   └── reveal.js              # Edge-detection Sketch Bloom Reveal effect (Lazy HTTP)
├── scripts/
│   ├── install-win.ps1        # PowerShell wrapper calling target/release/agy-theme.exe install
│   └── install-unix.sh        # Bash wrapper for macOS and Linux
├── themes/
│   ├── themes.json            # 71 preset definitions across all 8 theme categories
│   ├── assets/                # Videos, posters, Mali WOFF2 fonts, audio, and claude-scenes/ (20 animated SVGs)
│   └── user_media/            # User-uploaded wallpapers, videos, and task voices
├── docs/
│   └── demo.webp              # Animated preview image
├── references/
│   └── theme-schema.md        # Schema reference for themes.json
├── agy-theme.bat              # Interactive Windows launcher and CLI wrapper
├── Cargo.toml                 # Crate manifest and LTO / opt-level="s" release settings
├── SKILL.md                   # Skill specification
├── README.vi.md               # Vietnamese documentation
└── LICENSE                    # MIT License
```

## Credits

- Upstream Tawa Rust Edition fork: [furinamikuvn/antigravity-custom-theme-mod](https://github.com/furinamikuvn/antigravity-custom-theme-mod) (MIT License)
- Original Antigravity Custom Theme project: [giakiet22102006/antigravity-custom-theme-skill](https://github.com/giakiet22102006/antigravity-custom-theme-skill) (MIT License)
- Live ASCII engine, 12 scenes, and 5 atmosphere themes: [0toshigami/claude-desktop-themes](https://github.com/0toshigami/claude-desktop-themes) (MIT License, Copyright 2026 0toshigami)
- 20 official animated SVG scenes: [anthropics/claude-plugins-official (`plugins/theme-examples`)](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/theme-examples) (Apache 2.0 License)
- 5-pass Schwarzschild WebGL2 `Event Horizon` shader: [MoebiuS451/claude-desktop-event-horizon](https://github.com/MoebiuS451/claude-desktop-event-horizon) (MIT License, Copyright 2026 Olivier BERTHIER Msc)
- `Claudecord` Discord palettes and styling: [NassCT/claudecord](https://github.com/NassCT/claudecord) (MIT License, Copyright 2026 NassCT)
- Claude Desktop theme catalog reference: [buildwithclaude.com/themes](https://buildwithclaude.com/themes)
- Liquid Glass optical reference: [liquidglass.onemorethink.dev](https://liquidglass.onemorethink.dev/)

## License

Released under the MIT License. See [LICENSE](LICENSE) for full terms.
