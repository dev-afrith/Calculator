# Advanced Calculator Web App

A modern, multi-mode calculator built with vanilla HTML, CSS, and JavaScript.

It includes:
- Standard and scientific calculation modes
- BMI analysis with health insights
- Weight unit conversion
- Currency conversion (USD-base reference rates)
- Local history tracking
- Light and dark themes
- Formula quick-reference sidebar

## Table of Contents

1. [Features](#features)
2. [Demo and Screenshots](#demo-and-screenshots)
3. [Tech Stack](#tech-stack)
4. [Project Structure](#project-structure)
5. [Getting Started](#getting-started)
6. [Keyboard Shortcuts](#keyboard-shortcuts)
7. [How It Works](#how-it-works)
8. [Data and Privacy](#data-and-privacy)
9. [Known Limitations](#known-limitations)
10. [Customization Guide](#customization-guide)
11. [Contributing](#contributing)
12. [License](#license)

## Features

### 1) Standard Calculator
- Basic arithmetic operations: `+`, `-`, `*`, `/`
- Percent, sign toggle, backspace, all-clear
- Expression + result display with adaptive font sizing

### 2) Scientific Calculator
- Trigonometric functions: `sin`, `cos`, `tan`, and inverse variants
- Angle modes: `DEG` and `RAD`
- Logarithmic and exponential functions: `log`, `ln`, `log2`, `exp`
- Powers and roots: `x^2`, `x^3`, `x^y`, `sqrt`, `cbrt`
- Utilities: factorial, reciprocal, absolute, floor, ceil, round, constants (`pi`, `e`)
- Memory controls: `MS`, `MR`, `M+`, `MC`
- Inverse toggle (`INV`) for fast function switching

### 3) BMI Calculator and Analysis
- Metric (`kg/cm`) and imperial (`lb/in`) units
- BMI category detection:
  - Underweight
  - Normal
  - Overweight
  - Obese
- Extended outputs:
  - BMR estimate
  - Ideal weight range
  - TDEE (sedentary/active/very active)
  - Body water estimate
- Inline result + detailed popup analysis

### 4) Weight Converter
- Supported units: `kg`, `g`, `lb`, `oz`, `mg`, `tonne`, `stone`, `carat`
- Instant conversion with swap support
- Multi-unit comparison grid

### 5) Currency Converter
- Multiple global currencies supported
- From/to selector with quick swap
- Rate chip display (`1 FROM = X TO`)
- Quick compare cards against major target currencies
- Uses local reference rates in `script.js` (USD base)

### 6) Sidebar Utilities
- Calculation history with timestamps and entry tags
- Click-to-load from history
- Formula and constants quick-reference panels

### 7) UX Enhancements
- Fully responsive layout for desktop and mobile
- Theme switching with persistence
- Toast notifications for user feedback
- Keyboard-first operation support

## Demo and Screenshots

If you deploy this project (GitHub Pages, Netlify, Vercel), add your links and images below:

- Live Demo: `https://calculator-afrith-15.vercel.app/`
- Screenshot (Main UI): `assets/screenshot-main.png`
- Screenshot (Scientific): `assets/screenshot-scientific.png`

## Tech Stack

- HTML5
- CSS3 (custom properties, responsive layout, animations)
- Vanilla JavaScript (DOM API, localStorage)
- Google Fonts (`Nunito`, `JetBrains Mono`)

No build tool or framework is required.

## Project Structure

```text
Calculator/
|-- index.html     # App structure and UI layout
|-- style.css      # Theme system, responsive design, component styling
|-- script.js      # App logic, calculators, converters, history, shortcuts
```

## Getting Started

### Option 1: Run directly

1. Clone the repository:
```bash
git clone https://github.com/dev-afrith/Calculator
```
2. Open the project folder.
3. Double-click `index.html` to launch in your browser.

### Option 2: Run with local server (recommended)

Using VS Code Live Server or any static server avoids browser edge cases.

Example with Python:

```bash
python -m http.server 5500
```

Then open: `http://localhost:5500`

## Keyboard Shortcuts

### Global
- `Alt + 1` -> Standard tab
- `Alt + 2` -> Scientific tab
- `Alt + 3` -> BMI tab
- `Alt + 4` -> Weight tab
- `Alt + 5` -> Currency tab
- `Esc` -> Close BMI popup or sidebar

### Standard and Scientific
- `0-9`, `.`, `+`, `-`, `*`, `/`
- `Enter` or `=` -> Evaluate
- `Backspace` -> Delete last digit
- `Delete` or `Esc` -> All clear
- `%` -> Percentage

### Scientific additional quick keys
- `s` -> `sin`
- `c` -> `cos`
- `t` -> `tan`
- `l` -> `log`
- `n` -> `ln`
- `r` -> `sqrt`
- `i` -> Toggle inverse mode
- `p` -> `pi`
- `e` -> Euler's constant
- `(`, `)`, `^` supported

## How It Works

### Expression evaluation
- Standard and scientific expressions are converted to JavaScript-safe formats and evaluated in-browser.
- Results are formatted for readability with exponential/compact handling for extreme values.

### History
- Each calculation/conversion entry is stored with:
  - expression
  - result
  - timestamp
  - source tag (standard, scientific, BMI, weight, currency)
- History is capped to avoid unlimited growth.

### Theme persistence
- Theme choice is stored in `localStorage` and restored on reload.

## Data and Privacy

- All app state is client-side only.
- No backend is used.
- No user data is sent to any server by this codebase.
- Browser storage keys currently include:
  - `tide_theme`
  - `tide_hist`

## Known Limitations

- Currency rates are hardcoded reference values, not pulled from a live API.
- `eval`/`Function` style expression evaluation is used internally, so input sanitization should be strengthened before production-hardening.
- Some advanced scientific math domains (for example invalid inverse trig inputs) return generic `Error`.
- History records conversions on each live change, which can create many entries quickly.

## Customization Guide

### Update currency rates

Edit `cR` and `cN` in `script.js`.

### Add new weight units

Update:
- `wtF` (conversion factor map)
- `wtN` (display name map)

### Tune UI themes

Edit CSS variables under:
- `[data-theme="dark"]`
- `[data-theme="light"]`

### Change app title/branding

Update:
- `<title>` in `index.html`
- Header logo text and sidebar title in `index.html`

## Contributing

1. Fork the repository
2. Create a feature branch:
```bash
git checkout -b feat/your-feature
```
3. Commit your changes:
```bash
git commit -m "Add: your feature summary"
```
4. Push your branch and open a pull request

## License

Published under the MIT License.


```text
MIT License
```
