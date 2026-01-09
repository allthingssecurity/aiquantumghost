# 🎮 Universal 2D Game Template

A "batteries-included" starter kit for creating 2D web games without the hassle of setting up engines, controls, or fixing asset transparency manually.

## 🚀 Features
- **Ready-to-use Game Engine**: Pre-configured Phaser 3 setup.
- **Mobile Controls**: On-screen D-pad and buttons appear automatically on mobile devices.
- **Asset Fixer Tool**: A Python script to automatically remove backgrounds and fix transparency issues (no more "checkered background" struggles!).
- **Configurable**: Change speed, map size, and assets in one place.

## 📁 Structure
- `game.js`: The main game logic.
- `index.html`: The web page and mobile controls.
- `assets/`: Place your images here.
- `tools/process_assets.py`: The magic tool to fix your images.

## 🛠 How to Create Your Game

### 1. Add Your Assets
1. Find a character image you like.
2. Save it as `assets/player.png`.
3. Find a tileset or background image.
4. Save it as `assets/tiles.png`.

### 2. Fix "Bad" Assets (The Magic Step)
If your images have white backgrounds or "fake transparency" (checkered patterns), run the included tool:

```bash
# Fix a single file
python tools/process_assets.py assets/player.png

# OR Fix everything in the assets folder
python tools/process_assets.py assets/
```

This script will automatically detect the background color (from the corners) and remove it!

### 3. Configure the Game
Open `game.js` and look for `GAME_CONFIG` at the top. You can change:
- `playerSpeed`: How fast the character moves.
- `playerScale`: Size of the character (e.g., 1.5 for 150%).
- `mapWidth` / `mapHeight`: Size of the world.

### 4. Run It!
You need a local web server to run Phaser games (due to browser security).

```bash
npx http-server -c-1
```
Then open the link shown (usually `http://127.0.0.1:8080`).

## 📱 Mobile Support
The game automatically detects touch devices and shows a D-pad and Action button. You can test this on desktop by using Chrome DevTools (F12) -> Toggle Device Toolbar (Ctrl+Shift+M).
