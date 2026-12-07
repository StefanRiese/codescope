<p align="center">
  <img src="icons/icon-192.png?v=1.2.6" width="128" alt="Codescope icon">
</p>

<h1 align="center">Codescope</h1>

<p align="center">
  <a href="https://stefanriese.github.io/codescope/"><img src="https://img.shields.io/badge/app-live-38bdf8?logo=githubpages&logoColor=white" alt="Live app"></a>
  <a href="https://github.com/StefanRiese/codescope/actions/workflows/ci.yml"><img src="https://github.com/StefanRiese/codescope/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/StefanRiese/codescope/releases"><img src="https://img.shields.io/github/v/release/StefanRiese/codescope?include_prereleases&sort=semver" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/StefanRiese/codescope" alt="License"></a>
  <a href="https://github.com/StefanRiese/codescope/commits/main"><img src="https://img.shields.io/github/last-commit/StefanRiese/codescope" alt="Last commit"></a>
  <a href="https://github.com/StefanRiese/codescope/stargazers"><img src="https://img.shields.io/github/stars/StefanRiese/codescope?style=flat" alt="Stars"></a>
  <img src="https://img.shields.io/badge/PWA-offline%20ready-5a0fc8" alt="PWA">
  <img src="https://img.shields.io/badge/platform-iOS%20%7C%20Android%20%7C%20desktop-lightgrey" alt="Platforms">
</p>

**Codescope** looks inside QR codes, DataMatrix and other barcodes. Take a **photo of a code** and it decodes the content, checks GS1 data (application identifiers, Digital Link, Russian marking codes) against the official standard, and recreates a clean digital copy – same content, same modules – as **PNG, JPEG or SVG**.
Built for the iPhone, runs entirely in the browser. No server, no upload.

**Live app:** https://stefanriese.github.io/codescope/

<p align="center"><img src="assets/qr-app-link.svg" width="200" alt="QR code linking to the app"><br>
<sub>Scan with your iPhone camera to open the app.</sub></p>

## Use on iPhone

1. Open the link above in Safari.
2. *Share → Add to Home Screen* to install it as an app (works offline afterwards).
3. Pick a source:
   - **Take photo** – opens the iOS camera app. Photos taken this way can be saved to your Photos app with **Save photo to Photos** (share sheet → *Save Image*)
   - **Photo library** – import an existing photo
   - **Live scan** – opens the camera inside the app and reads continuously; on the first confirmed read it freezes the frame and shows the result. Only the code types enabled in Settings are scanned
4. Check the result, choose module size / quiet zone, then export **PNG**, **JPEG** or **SVG**. On a phone the iOS share sheet opens (*Save Image*, *Save to Files*, AirDrop, …).

## Settings

Use the icons in the header: the circular arrow resets the screen (clears photo and result), the gear opens the settings:

- **Language:** automatic, English or Deutsch
- **Code types:** choose which types are looked for in a photo (everything is on by default). See *Supported codes* below
- **Appearance:** automatic, light or dark
- **Updates:** shows the installed version, checks GitHub for a newer one (a red dot on the gear appears automatically) and updates with one tap
- **GitHub:** link to this repository
- **Share this app:** DataMatrix code with the link to the web app. The iPhone camera app doesn't read DataMatrix, so scan it with this app

## Supported codes

| Type | Content | Modules / bars |
| --- | --- | --- |
| QR Code, Micro QR, DataMatrix, Aztec | decoded | compared module by module with the photo, so you can see that the copy is identical |
| PDF417, EAN-13/8, UPC-A/E, Code 128 (incl. GS1-128), Code 39, Code 93, ITF, Codabar, GS1 DataBar (Omni, Limited, Expanded) | decoded | re-encoded from the content; the decoder gives no bar data to compare with the photo, and the result card says so |

Linear codes get at least 10 modules of quiet zone in the export. 2D matrix codes are tried first, the other types only when no matrix code is found. GS1 content (GS1-128, GS1 DataBar, GS1 DataMatrix / QR, Digital Link) gets the same application identifier analysis.

## How it works

1. The photo is decoded with [zxing-wasm](https://github.com/Sec-ant/zxing-wasm) (ZXing-C++ compiled to WebAssembly), which handles perspective, rotation, blur and inverted codes.
2. From the decoded content, symbol version, EC level and mask pattern (QR) / symbol size (DataMatrix), the code is **re-encoded**, which gives a clean, damage-free symbol.
3. The app compares the result with the modules sampled from the photo and tells you if they are identical. If a clean re-encode isn't possible, or you tick *Use modules exactly as sampled from the photo*, the sampled modules are used.
4. The module matrix is rendered to PNG/JPEG (canvas) or SVG (vector paths).

### GS1 codes

If the code is a GS1 symbol (GS1 DataMatrix, GS1 QR), the content is split into its **application identifiers** (AI). Each one is listed with its meaning and value, plus an interpretation where it makes sense: dates (`271231` → 2027-12-31), measurements (`3103` + `000750` → 0.750 kg), prices, and the check digit of GTIN / SSCC / GLN.

**Conformance check:** every element is validated against the official GS1 syntax. Anything that doesn't conform is shown in **red**, with the offending characters marked and the reason stated: unknown AI, wrong length, illegal characters, wrong check digit, impossible date or time, invalid country or currency code, invalid piece-of-total, and more. The content field gets a red border and a banner counts the problems.

GS1 codes are re-encoded as GS1 (FNC1), so the recreated modules stay identical to the photo.

**Without the GS1 flag:** some DataMatrix codes carry GS1 element strings with group separators but lack the GS1/FNC1 marker. These are detected as well (marked "without GS1 flag"), re-encoded byte for byte, and checked like any other GS1 content. Plain text, digit-only strings and URLs are not mistaken for GS1.

**GS1 Digital Link:** a QR code holding a Digital Link URL such as `https://id.gs1.org/01/09501101530003/10/LOT42?17=271231` is split into its application identifiers (key and qualifiers from the path, data attributes from the query) and validated like any other GS1 content. The URL stays the content, so the recreated code is unchanged. Other query parameters (`linkType`, `utm_…`) are listed but not checked. The structure is checked as well: the key must come first, qualifiers must be valid for that key and in order (for example `10` and `21` under `01`), and key or qualifier AIs must not be in the query string. Compressed Digital Links are not decoded and are shown as plain URLs. The key/qualifier table is hand-coded from the GS1 Digital Link standard (the rest of the GS1 data is generated from the official dictionary).

**Russian marking codes (Честный ЗНАК):** `(01)GTIN(21)serial` followed by `(91)` key and `(92)` signature, or the short `(93)` tail, is recognised and labelled. Only the syntax is checked, the cryptographic signature is not verified.

#### Where the AI data comes from

The AI table (541 AIs with format, length and character set) and the ISO 3166 / ISO 4217 code lists are generated from GS1's official [GS1 Barcode Syntax Dictionary](https://github.com/gs1/gs1-syntax-dictionary) and [GS1 Syntax Engine](https://github.com/gs1/gs1-syntax-engine) (Apache-2.0) by `tools/build-gs1-data.mjs`. The validators in `gs1.js` are JavaScript ports of the official linters. `node tools/verify-gs1.mjs` re-checks everything against the official sources: all AIs and format specs, and the official pass/fail test vectors of every ported validator (3,440 vectors, all agree).

Not checked (validators of the dictionary that are not ported): GS1 company prefix length (`gcppos`), latitude/longitude, coupon formats, import index, package type, media type, position in sequence, hyphen. Rules between AIs (required / excluded combinations) are not evaluated either, because they apply to the combined data of all barcodes on an item, not to one symbol. The AI names are descriptive English terms based on the official titles.

### Limitations
- Not supported: MaxiCode, Han Xin, stacked or 2D-composite DataBar, Code 11, MSI, Pharmacode, postal codes.
- Linear codes and PDF417 are recreated from their content with default settings (code set, error-correction level); the original encoder's choices can't be read from the photo.
- Re-encoding reproduces the original encoder's choices only when the content is encoded the standard way. If the modules differ from the photo (reported in the result card), the content is still correct, so the copy scans the same.
- Unusual GS1/FNC1 structures in DataMatrix may fall back to the sampled modules.
- Very low-resolution or heavily damaged photos may not decode – take a sharper photo with a white margin around the code.

## Development

No build step for the app itself. Static files only.

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

### Tests

```bash
npm ci
npm test                    # unit tests (GS1) + codec round trips (write → photo → decode → re-encode → identical modules)
npx playwright install chromium
npm run test:e2e            # headless Chromium at phone size, synthetic photos, the whole UI
npm run verify:gs1          # compare against GS1's official sources (needs network)
```

GitHub Actions (`.github/workflows/ci.yml`) runs all of this on every push and pull request, plus weekly. A push to `main` deploys to GitHub Pages only when the tests pass.

### Layout

| Path | Purpose |
| --- | --- |
| `index.html`, `style.css` | page and styling |
| `app.js` | entry point (holds `VERSION`), wires the modules together |
| `js/` | ES modules: `strings` / `i18n` / `theme`, `state` (shared mutable state), `decode` + `codes`, `pipeline` (photo → result), `result` (re-encode, GS1 view), `output` (canvas / SVG / export), `live` (camera scan), `settings`, `update`, `reset`, `status` |
| `sw.js`, `manifest.webmanifest` | PWA / offline |
| `recreate.js` | re-encodes the decoded content into identical modules |
| `gs1.js`, `gs1-data.js` | GS1 AI parser/validator and generated official data |
| `tools/` | `build-gs1-data.mjs` (regenerate data), `verify-gs1.mjs` (check against official sources) |
| `test/`, `.github/workflows/` | unit, codec and browser tests; CI and Pages deployment |
| `vendor/` | zxing-wasm 3.1.8 (reader + writer; MIT wrapper around ZXing-C++, Apache-2.0) |
| `icons/` | app icon (SVG + PNG) |

When releasing, bump `VERSION` in `app.js`, `CACHE` in `sw.js` and add an entry to `CHANGELOG.md`.

## License

MIT for this project (see `LICENSE`). Bundled zxing-wasm: see `vendor/ZXING-WASM-LICENSE`.
