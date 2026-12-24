# Crownfront

A locally hosted tactical chess RPG. Command a customizable King and successive companion waves against a computer-controlled army.

The battlefield uses a WebGL board with articulated 3D characters, movement, combat effects, and an adjustable camera. Drag to rotate, scroll to zoom, and use Reset camera to restore the view. Switch to 2D view for keyboard square selection or when WebGL is unavailable.

## Start locally

Install Node.js 18 or newer, then open PowerShell in this folder and run

```powershell
npm start
```

Open **http://127.0.0.1:8080** in your browser. No dependency installation or internet connection is needed after Node.js is installed. Press Ctrl+C in the terminal to stop the server.

On Windows, you can also double-click **Start Crownfront.cmd** and open the address shown in its window. To choose a different port in PowerShell, set `$env:PORT = 8081` before running `npm start`.

## Playing

Preparation opens in the Royal Chamber. Drag horizontally and vertically to orbit the King, or use the Front, Right, Back, Left, Top, and Bottom buttons. Views ease smoothly between angles. Customize Skin, Color 1, Color 2, and Color 3 using the color pickers or hex fields. The King and Queen share the palette. Colors and stat allocations are saved locally. Choose **Choose squad** to browse Queen, Rook, Bishop, Knight, and Pawn sections.

All characters use articulated 3D geometry. The King and Queen draw on the supplied royal references. The companions share their sculpted proportions and detailing, with role-specific armor, hoods, clothing, equipment, and idle movements.

1. The King starts with zero allocated points. Allocate up to 16 points across attributes, with a maximum of 8 per attribute. Reset colors and reset stats are independent.
2. Hover or focus a character to see its skill and base attributes. Choose one, two, or three companions for the opening wave.
3. Enter the arena. Sides alternate turns; on your turn, freely choose any ready allied piece. Each deployed piece can activate once per cycle, and the activation track shows ready and acted pieces.
4. Choose Move, Attack, or the unit's skill and click a highlighted square. Attacks and offensive skills require an adjacent enemy, including diagonals. Guard grants a shield and ends the activation. Skills consume shared energy and have individual cooldowns.
5. When a squad falls, choose one challenger from up to three surviving reserves for the next wave. You may also fight with your King alone for the rest of the cycle and choose again afterward. The AI selects its own challenger.
6. Each King is immune to damage until eight of their companions have fallen. Once the ward breaks, defeat the opposing King to win. The battle log records damage, effects, waves, and promotions.

The Queen can shift between assault and bulwark stances. Knights bypass castling interception, Rooks can establish a castling ward with Guard, Bishops provide support or curses, and Pawns become Veterans after a knockout. The Field manual in the game explains movement and attributes.

Movement follows each piece's chess geometry, with Kings and Pawns stepping one square in any direction. Support skills have their own ranges. Agility affects critical and dodge chances. Energy refills each cycle, and Command increases the pool. The AI evaluates adjacent targets, skills, positions, and reserve choices.

## Tests and files

Run `npm test` to check roster size, legal actions, ward thresholds, wave selection, and automated matches.

- `server.mjs` serves the game on the loopback address.
- `public/engine.js` contains combat rules and AI.
- `public/ui.js`, `public/style.css`, and `public/index.html` provide the interface.
- `public/characters.js` contains the original full-body character illustrations.
- `public/scene.js` builds and animates the 3D board.
- `public/royal-models.js` builds and animates the sculpted character models.
- `public/anime-models.js` exposes the character model and animation functions.
- `public/preview.js` provides the rotatable character turntable.
- `public/preparation.js` defines the preparation screens.
- `public/vendor/` includes Three.js and its MIT license for offline rendering.
- `engine.test.mjs` contains automated tests.

Matches live in browser memory and reset on refresh. The server listens only on the local machine.

- `public/piece-icons/` contains transparent front-view renders of every 3D piece, used for roster portraits and in-battle piece icons. To regenerate them, start `npm start` and run `node scripts/bake-piece-icons.mjs` on Windows with Microsoft Edge installed.
- Squad setup now walks through Queen, Rook, Bishop, Knight, and Pawn selections in order with exact quotas of 1, 2, 2, 2, and 8. Filling a category advances automatically; completing the eight Pawns opens the arena confirmation. The 25-piece roster is saved in this browser.
