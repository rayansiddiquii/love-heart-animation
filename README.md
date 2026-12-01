# ♥ Love Heart Animation

An animated heart made entirely of **"I love you" in 20+ languages**, drawn on an HTML5 canvas with plain JavaScript. No libraries, no build step.

## ❤️ Preview

![Love Heart Animation](assets/preview.gif)

**Live demo:** https://rayansiddiquii.github.io/love-heart-animation/

## Features

- Heart outline draws itself word by word, then the inside fills from top to bottom
- "I love you" in many languages and scripts (Urdu, Arabic, Hindi, Korean, Japanese, Chinese, Thai, Greek, Cyrillic and more)
- Random words glow white after the heart is complete
- Floating heart balloons across the whole screen
- Optional music that starts together with the heart
- Optional lyrics behind the heart, typed word by word or letter by letter
- Responsive: adapts to any screen size

## How to run

1. Download or clone this repo.
2. Open `index.html` in your browser (or use the VS Code "Live Server" extension).
3. Click or tap the screen to start. Click again (or press `R`) to replay.

Browsers block audio until the user interacts with the page, which is why the animation starts on a tap.

## Add your own song and lyrics

1. Put your audio file in the project folder and name it `song.mp3`
   (or change the `src` of the `<audio>` tag in `index.html`).
2. Open `script.js` and fill the `LYRICS` array. `t` is the second when the line should appear:

```javascript
const LYRICS = [
  { t: 0,   text: "first line" },
  { t: 4.5, text: "second line" },
];
```

> **Note:** This repo does not include any song or lyrics. Only use music and lyrics that you have the rights to use.

## Customize

All settings are at the top of `script.js`.

| Setting | What it does |
|---|---|
| `PHRASES` | The languages shown in the heart. Add or remove any. |
| `OUTLINE_TIME`, `FILL_START`, `FILL_END` | Timing of the outline and the inner fill (seconds) |
| `LYRIC_FONT`, `LYRIC_SIZE`, `LYRIC_WEIGHT` | Lyrics font and size |
| `LYRIC_X`, `LYRIC_Y`, `LYRIC_ALIGN` | Lyrics position (0 to 1 of the screen) |
| `LYRIC_ANIM` | `"word"`, `"letter"` or `"fade"` |
| `BALLOONS`, `BALLOON_COUNT`, `BALLOON_SPEED` | Floating hearts |
| `RED_SHADES`, `BALLOON_COLORS` | Colors |

To use another font, add it with a Google Fonts `<link>` (or `@font-face`) and set `LYRIC_FONT`.

## How it works

- The heart shape uses the classic parametric heart curve:
  `x = 16·sin³(t)`, `y = 13·cos(t) − 5·cos(2t) − 2·cos(3t) − cos(4t)`
- Each row of the heart is measured, and words are packed into it so they stay inside the shape.
- Outline words are timed by their position along the curve; inner words by their height.

## Browser support

Any modern browser with HTML5 Canvas (Chrome, Edge, Firefox, Safari).

## License

Code is released under the [MIT License](LICENSE). Fonts loaded from Google Fonts (Pacifico) are under the SIL Open Font License.

## Credits

Inspired by a Python turtle "love heart" animation. This version is a from-scratch JavaScript implementation.