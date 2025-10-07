# Easy Snake Game

A small browser-based Snake game you can open locally in any modern browser. No build tools or servers are required.

## How to Run

1. Download or clone this repository.
2. Open `index.html` in your browser (double-click it, or drag-drop into a tab).
   - If your browser blocks `localStorage` for file URLs, use a lightweight server (see below).

### Optional: Run with a local server

Use any simple static server:

- Python 3: `python3 -m http.server 8000`
- Node: `npx serve .`

Then open `http://localhost:8000`.

## How to Play

- Use Arrow keys or WASD to move.
- Press Space or Enter to Start/Pause.
- Click the on-screen D-pad on touch devices.
- Change Speed from the dropdown.
- Eat food to grow and increase your score. Avoid walls and yourself.

High score is saved in your browser.