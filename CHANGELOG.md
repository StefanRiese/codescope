# Changelog

All notable changes to this project are documented here.
Format based on [Keep a Changelog](https://keepachangelog.com/), versioning follows [SemVer](https://semver.org/).

## [1.2.8] - 2026-12-31

### Fixed
- GS1: the delivery date and time in (4324) and (4325) may now have the time `9999` (no time specified), following a change in the official GS1 dictionary. Such codes were wrongly reported as invalid.

### Changed
- GS1 data regenerated from the official sources; (4324) and (4325) have readable names.

## [1.2.7] - 2026-12-31

### Changed
- Settings: every section is now a card like on the main page, instead of horizontal lines under some rows only. The GitHub button is as wide as the other buttons, and *Select all* no longer touches the last code type.

## [1.2.6] - 2026-12-07

### Changed
- `app.js` split into ES modules under `js/` (no behavior change).

## [1.2.5] - 2026-12-04

### Changed
- Live scan uses the first valid read right away instead of waiting for two identical consecutive reads.

## [1.2.4] - 2026-12-04

### Fixed
- Live scan on iPhone: the Close button was cut off at the bottom of the screen. The view is sized to the visible page again (the full-height sizing from 1.2.3 was taller than the visible area); a test now checks that the button is fully on screen.

## [1.2.3] - 2026-12-04

### Fixed
- Live scan on iPhone: the camera picture was shown small in the middle of the screen (or jumped between small and big) after the first time. iOS Safari left the video's own layer at a stale size, so the picture is now painted by the app onto a full-screen canvas (the video element only feeds frames), with the detected code outlined on top.
- Live scan: the view now uses the full screen height, which removes a black strip at the bottom on iPhone.

## [1.2.2] - 2026-12-04

### Fixed
- Live scan on iPhone: the camera picture could still appear small with a black border when opened a second time. The live view is now shown before the video starts playing (Safari lays out a video wrongly when it starts inside a hidden element), and the video element is fully reset when the view closes.

## [1.2.1] - 2026-12-04

### Fixed
- Live scan: when opened a second time on iPhone the camera picture was shown small in the middle of the screen with a wide black border. The picture now always fills the screen (cropped at the edges instead of letterboxed); the whole frame is still decoded.

## [1.2.0] - 2026-12-04

### Added
- **Live scan:** a new *Live scan* button opens the camera and reads continuously. On the first confirmed read (two consecutive frames agree) the camera closes and the frame goes through the normal result pipeline, like a photo. Only the code types switched on in Settings are looked for; 2D codes are tried every frame, the other types every third frame.

## [1.1.0] - 2026-12-03

### Added
- **More code types:** Aztec, PDF417, EAN-13, EAN-8, UPC-A, UPC-E, Code 128 (including GS1-128), Code 39, Code 93, ITF, Codabar and GS1 DataBar (Omni, Limited, Expanded). GS1-128 and GS1 DataBar content gets the full application identifier check. Aztec is compared module by module with the photo; the other types are re-encoded from the content (the result card says no comparison is possible). Linear codes are exported with at least 10 modules of quiet zone.
- **Settings → Code types:** choose which code types are looked for in a photo. Everything is on by default; the choice is remembered. When nothing is found and some types are off, the message points to the setting.
- Dependabot keeps GitHub Actions and the dev dependencies up to date (weekly).

### Changed
- 2D matrix codes (QR, Micro QR, DataMatrix) are searched first; Aztec, PDF417 and the linear types only when none is found, so linear readers can't misfire on noise.
- New tagline: "Inspect, verify and recreate QR codes and barcodes".

## [1.0.0] - 2026-12-03

### Changed
- **The app is now called Codescope** (formerly Code Recreator): it inspects and verifies codes as well as recreating them. New tagline, manifest and README.
- New home: https://stefanriese.github.io/codescope/ and https://github.com/StefanRiese/codescope. The old address stops working, so installed home-screen apps must be removed and added again from the new URL.
- The QR code in the README and the DataMatrix in Settings point to the new address.

## [0.9.0] - 2026-12-03

### Added
- **GS1 Digital Link:** QR codes (or DataMatrix) holding a Digital Link URL are split into their application identifiers, listed with meaning and interpretation, and validated (values and structure: key first, valid and ordered qualifiers, no key or qualifier AIs in the query string, no duplicates). Non-GS1 query parameters are listed separately. The URL remains the content, so the recreated code is identical. Compressed Digital Links are not decoded.
- Tests for Digital Link parsing, a round trip and the browser flow.

## [0.8.0] - 2026-12-03

### Added
- **GS1 without the GS1 flag:** DataMatrix codes holding GS1 element strings with group separators but no FNC1 marker are detected, listed by application identifier, validated and re-encoded identically.
- **Russian marking codes (Честный ЗНАК):** AI 91 / 92 / 93 are labelled as verification key / crypto signature / short crypto tail when they follow 01 + 21, and the result card says the signature is not verified.
- **Automated tests:** unit tests for the GS1 logic, codec round trips (all QR error-correction levels and masks, DataMatrix sizes, GS1, noisy and inverted photos) and browser tests that drive the whole UI. `npm test`, `npm run test:e2e`.
- **CI:** GitHub Actions runs the tests on every push and pull request, plus a weekly run that also checks the GS1 data against the official sources.

### Changed
- GitHub Pages is now deployed by our own workflow after the tests pass, using current action versions. This removes the "Node.js 20 is deprecated" warning of the managed Pages build.
- Re-encoding logic moved from `app.js` to `recreate.js` (no behaviour change).

## [0.7.0] - 2026-12-03

### Added
- **GS1 conformance check:** content that does not conform to the GS1 syntax is highlighted in red. Per application identifier the app checks the AI itself, length, character set, check digits (GTIN, SSCC, GLN, GRAI, GSRN, GMN, …), dates and times, ISO country / currency codes, piece-of-total, IBAN and more. The offending characters are marked, the reason is stated, and a banner shows how many identifiers are invalid.
- **Save photo to Photos:** photos taken with "Take photo" can be saved with one tap (iOS share sheet → *Save Image*). The original full-resolution file is saved unchanged.
- `tools/verify-gs1.mjs` checks the GS1 implementation against GS1's official dictionary and test vectors.

### Changed
- The GS1 data is now generated from GS1's official syntax dictionary, covering all 541 application identifiers (previously a hand-written subset). Measurement AIs only accept the decimals GS1 defines (for example `3106` is unknown).
- Dates and times are interpreted for every AI that has them (for example 7007, 7011, 4324–4326, 7250/7251, 8008).

## [0.6.0] - 2026-12-03

### Added
- GS1 support: GS1 DataMatrix / GS1 QR codes are decoded into their application identifiers (AI). Each is listed with its meaning and value, with interpreted dates, measurements and prices, and a check-digit verdict for GTIN, SSCC and GLN. Covers the common AIs (01, 10, 11–17, 21, 240, 3100–3699, 390–393, 400–427, 7001–7023, 710–715, 8001–8200, 90–99, …).
- GS1 codes are re-encoded as GS1 so the recreated modules stay identical to the photo.

## [0.5.1] - 2026-12-03

### Fixed
- Settings: the GitHub button is centered again.

## [0.5.0] - 2026-12-03

### Added
- Reset button in the header, next to the settings gear. It clears the photo, the result and the status, and cancels a decode that is still running. It is disabled while there is nothing to reset.

## [0.4.2] - 2026-12-03

### Changed
- Dark mode now uses a near-black neutral palette instead of dark blue (background, cards, borders, status bar and splash colour).

## [0.4.1] - 2026-12-03

### Removed
- The "Choose file" button. On iPhone, "Photo library" already offers the Files app as a source. Drag & drop on desktop still works.

## [0.4.0] - 2026-12-03

### Removed
- The in-app live "Camera" button and its preview. "Take photo" (the native iOS camera, full resolution and proper focus) is now the main button.

## [0.3.2] - 2026-12-03

### Fixed
- Camera view: the Cancel button was unreadable in light mode (dark text on the black camera overlay). Camera controls now always use light text on a translucent background.

## [0.3.1] - 2026-12-03

### Changed
- Flat, single-colour line icons (inline SVG) replace the emoji in the buttons, the settings gear and the back button. They follow the light/dark theme.
- Success message uses a plain check mark instead of an emoji-style one.

## [0.3.0] - 2026-12-03

### Added
- The original photo is now shown on the main page, with the detected code outlined. It also appears when no code was found, so you can see what the app got.

## [0.2.2] - 2026-12-03

### Fixed
- When running as an installed app (PWA) on iPhone, the title row on the main page and in Settings sat inside the blurred status-bar area. Both now start well below the safe-area inset.

## [0.2.1] - 2026-12-03

### Fixed
- Settings is now a full-screen page that respects the iPhone safe areas (Dynamic Island / notch / home indicator), so nothing is hidden behind the island.
- Settings content scrolls reliably, the page behind it no longer scrolls.
- Added a clear "‹ Back" button in the settings header.

## [0.2.0] - 2026-12-03

### Added
- Settings sheet (⚙️ in the header) with language (automatic / English / Deutsch), appearance (automatic / light / dark), version number, update check with "Update now" button, GitHub link and a DataMatrix code linking to the web app.
- German translation of the whole UI.
- Light/dark theme switch; choices are remembered.
- Silent update check on start; a red dot on the gear indicates a new version.

## [0.1.6] - 2026-12-03

### Fixed
- Updated icons sometimes did not show: the service worker now revalidates with the server on every load (bypassing the 10-minute Pages HTTP cache), and the README icon URL is versioned to bypass GitHub's image proxy cache.

## [0.1.5] - 2026-12-03

### Changed
- App icon: the hard diagonal line is replaced by a smooth transition from the photo-like to the recreated code.

## [0.1.4] - 2026-12-03

### Changed
- Service worker is now network-first, so updates (e.g. the new icon) show up immediately instead of after a second reload.
- Header icon gets a subtle shadow so the white icon tile stands out.

## [0.1.3] - 2026-12-03

### Changed
- App icon: the divider between the photo-like and the recreated half is now diagonal.

## [0.1.2] - 2026-12-03

### Changed
- App icon is now split in two halves: a noisy, photo-like code on the left and the clean recreated result on the right.

## [0.1.1] - 2026-12-03

### Added
- QR code in the README that opens the app when scanned.

### Changed
- App icon is now a real, scannable QR code on a white tile.

## [0.1.0] - 2026-12-03

### Added
- Initial release.
- Read QR codes (incl. Micro QR) and DataMatrix codes from a photo.
- Input via live camera, "Take photo" (iOS camera), photo library and file picker; drag & drop on desktop.
- Clean re-encoding with the detected version, error-correction level and mask pattern (QR) or symbol size (DataMatrix); option to use the modules exactly as sampled from the photo.
- Export as PNG, JPEG and SVG with selectable module size and quiet zone; iOS share sheet ("Save Image") on touch devices.
- Installable PWA with offline support and app icon.
