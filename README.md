# Chai Tapri Tycoon website

The public site for [Chai Tapri Tycoon](https://playgama.com/game/yzhjjp6g7ec4xo), at [tapri.kabyik.dev](https://tapri.kabyik.dev).

Plain HTML, CSS and JavaScript. There is no build step: GitHub Pages serves this folder as it is.

## Look at it locally

```bash
npx serve .
```

## Where things are

| Path | What |
|---|---|
| `index.html` | The page |
| `css/site.css`, `js/site.js` | Styles, and the scrolling and video behaviour |
| `play/index.html` | Redirect to the game. Every Play now button goes here, so when the game's address changes, change it only in this file |
| `media/` | Artwork, clips and posters, filmed from the game itself |
| `media/music/` | Four tunes copied from the game, all Creative Commons 0: freesound.org 688945 (tapri), 639933 (college), 437642 (beach), 536638 (hill) |
| `fonts/` | Baloo 2 and Mukta, by Ek Type, under the SIL Open Font License |
| `CNAME` | The domain for GitHub Pages |

The menu's names and prices are copied from the game (`src/sim/stages/*.ts`). If they change there, change them here.

Clips ending in `-tall` are shown on upright phones. Visitors who ask for reduced motion get still pictures.
