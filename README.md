# Turntable Proof

[Try the live demo](https://muhiqsyed.github.io/turntable-proof/) · No sign-in or download required.

An offline browser tool for an object photographer checking work before taking an item off a turntable. Enter the angles of photos that came out and the maximum gap allowed by the shot list. The circular proof shows missing coverage and calculates the fewest extra whole-degree shots. A CSV doubles as a retake checklist.

## Try it on Windows
Open `dist/index.html` in Edge, Chrome or Firefox. No install, web server, login, or network connection is required. To rebuild or test from PowerShell, install Node.js 18+ and run from this folder:

```powershell
node build.js
node --test engine.test.js
Start-Process .\dist\index.html
```

No external dependencies. No Python is required.

## 30-second example
1. Open the demo. The fictional log starts with 10 recorded positions and a 35° maximum.
2. The three extra shots are **87°, 191°, 305°**; the largest gap drops from **59° to 34°**. Download the CSV to see recorded and required shots in order.
3. Add those three angles to the text box and check again. It reports **Coverage complete**.
4. Enter `360` as a reading and check. Input validation blocks export. **Load sample** restores the demo.

`fixtures/sample.txt` is the original log. `fixtures/sample-retake-plan.csv` shows the expected contents (browser export uses CRLF line endings).

## Why the shot count is minimal
Sort and deduplicate recorded angles. Consider each gap independently, including last-to-first across zero. A gap of size *G* cannot be covered by fewer than ceil(*G* / *M*) intervals of at most *M* degrees. The app places exactly that many intervals at balanced integer positions, so the count is optimal. Ties between positions are resolved by starting at the earlier endpoint and rounding down. The test oracle uses shortest paths through individual degrees, independently of the formula.

## Scope and authorship
AI-assisted portfolio prototype using fictional measurements. This is a spacing check, not photogrammetry: no evaluation of exposure, blur, occlusion, symmetry, lens geometry, multiple elevations or sub-degree machine accuracy. A full photograph set can still be unsuitable. Use your own shot protocol to set the spacing. Edits invalidate the previous plan until you run the check. CSV labels do not upload photos or control equipment.
