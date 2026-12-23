# Rimplot

Track a shooting session one tap at a time. See which spots account for your points and where your accuracy falls off.

![A sample half court with 28 attempts and five zone percentages](preview.svg)

## Log a workout

1. [Download Rimplot](https://github.com/oriyoung18/rimplot/archive/refs/heads/main.zip), unzip it and open `index.html` in a browser.
2. Choose **Start my session**. The sample chart stays separate.
3. Select **Make** or **Miss**, then tap the spot where you shot. Choose **Undo** to remove the most recent attempt.
4. Use **Export CSV** to keep a shot-by-shot record before clearing the session.

For keyboard entry, focus the court, move the aim circle with the arrow keys and press Enter. Use **M** for a make or **X** for a miss.

## How the chart works

The SVG uses feet as coordinates. The origin is the left corner of the baseline. The basket sits at (25, 5.25) on a 50 × 47 ft floor. A 23.75 ft arc meets two straight corner lines 22 ft from the center. A shot on the line counts as two.

The five zones are mutually exclusive. Shots within four feet of the hoop take priority over the rest of the paint. The tracker records field goals only. Each CSV row includes the attempt number, position, distance, zone, result and points.

The browser stores one personal session locally when storage is available. Clearing browser data or moving the file can make a session unavailable. Export the CSV for a durable copy.

## Development

`court.js` contains the geometry, counting and CSV functions. `app.js` translates taps into SVG coordinates and manages session storage. Run `node --test test.cjs` with Node.js 20 or newer to check line calls, scoring and input validation.

---

An [@oriyoung18](https://github.com/oriyoung18) project built with Codex.
