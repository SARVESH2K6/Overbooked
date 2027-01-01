# OVERBOOKED!

CheapSky bought a plane with six seats. Sales sold nine tickets. You're the entire ground crew.

[Play on Patch](https://patch.gg/games/zodiac2k6/overbooked) · [Watch the trailer](./Overbooked-Trailer.mp4)

## Play offline

Download `index.html` and open it in a current browser with WebGL 2 enabled. All the game code, procedural models, captions and sound are bundled inside. The first shift opens with a skippable 21-second story. Select **Watch trailer** on the title screen to replay it.

| Job | Keyboard or mouse | Standard controller |
| --- | --- | --- |
| Hold the press, release in green | F or right mouse | B or RT |
| Toggle fees | 1–4 | D-pad ↑ → ↓ ← |
| Board or take off | Enter | Y |
| Bump a traveler | B | LB |
| Move the agent | WASD or arrows | Left stick |
| Sprint and dash | Shift and Space | LT and A |
| Grab, carry or swap | E or click, hold to throw | X or RB |
| Tape a bin or a leak | T | RT |
| Serve water | F or Enter in flight | B or Y |
| Rotate and zoom | Q, R and scroll | Right stick |
| Pause | Esc | Start |

In the cabin, select a passenger and then a second seat to swap them. The side numbers show effective load per passenger including baggage. Red labels indicate loose loads. Keep the yellow dot inside the green box to launch. Check the pressure gauge during flight. Water calms passengers, while too many fees can start a riot.

## Progress

There are ten routes. On larger aircraft each seat marker and gate decision represents a party of travelers. The roster, fees, fuel bill and passenger count use the underlying head count. Finish a route, improve your reputation and pay the buy-in to unlock the next one. Use **Save slots** to export or import a JSON backup. Saves belong to the browser and origin where you play.

## Development

Use Node.js 20 or newer and run `npm install`, `npm test` and `npm run build`. The build writes the standalone HTML at the root and in `dist/`.

- `flight.js` holds the 60 Hz simulation, passengers, route rules and economy.
- `world.js` and `art.js` build and animate the Three.js dioramas.
- `story.js`, `cinema.js` and `sound.js` direct the in-engine trailer, captions and score.
- `main.js`, `style.css`, `strings.js` and `save.js` handle input, menus, localization and progress.

Three.js is distributed under the MIT license. Its notice is embedded in the standalone build.
