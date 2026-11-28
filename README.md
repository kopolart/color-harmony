# Color Harmony & Mixer

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Dependencies: none](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](#)
[![Build: none](https://img.shields.io/badge/build-none-informational.svg)](#)

Two classic colour tasks in one dependency-free page: **colour harmonisation** on the colour wheel and **exact two-colour mixing**.

**Live demo:** https://kopolart.github.io/color-harmony/ - open it in any modern browser, nothing to install or build.

![Screenshot](docs/screenshot.png)

## Features

- Base colour via picker or HEX input, with the value kept in the URL (`index.html#3366ff`)
- Six schemes generated instantly: complementary, analogous, triadic, split-complementary, tetradic (square) and monochromatic
- Click any swatch to copy its HEX
- Mixer: blend two colours with a 0-100% weight, read the result as HEX, RGB and CMYK, swap A/B
- Dark/light themes, responsive, no build step, no dependencies

## How the schemes are computed

Colours are converted to HSL, then the hue is rotated. Saturation and lightness stay untouched, so the scheme keeps the character of the base colour:

| Scheme | Hue shift |
| --- | --- |
| Complementary | 0, 180 |
| Analogous | -30, -15, 0, +15, +30 |
| Triadic | 0, 120, 240 |
| Split complementary | 0, 150, 210 |
| Tetradic (square) | 0, 90, 180, 270 |
| Monochromatic | same hue, lightness -26 ... +26 |

## How the mixer works

```
result = a * weight + b * (1 - weight)   // per RGB channel
```

This is a **linear RGB** blend: predictable and exact, which is what you want for UI work and CSS `color-mix()` parity. It is not a pigment model - mixing paints absorbs light rather than adding it, so red + yellow will not give you orange here (use HSL hue interpolation if you need that behaviour).

## Quick start

```bash
git clone https://github.com/YOUR-USER/color-harmony.git
cd color-harmony
python -m http.server 8000   # or simply open index.html
```

## Browser support

Chrome / Edge 90+, Firefox 90+, Safari 15+.

## License

MIT - see [LICENSE](LICENSE).