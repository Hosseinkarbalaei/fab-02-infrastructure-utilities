# Fab Start 02 · From Microfabrication to Wafer Engineering
[فارسی](README.fa.md) · Independent educational project by **Hosseinkarbalaei**.
[![Scientific checks](https://github.com/Hosseinkarbalaei/fab-02-infrastructure-utilities/actions/workflows/ci.yml/badge.svg)](https://github.com/Hosseinkarbalaei/fab-02-infrastructure-utilities/actions/workflows/ci.yml)

![Project visual poster](docs/media/project-poster.svg)

[**Download the complete offline presentation**](https://github.com/Hosseinkarbalaei/fab-02-infrastructure-utilities/releases/download/v0.3.0/Fab-Start-02-Public-Offline.zip) · [Editable full source ZIP](https://github.com/Hosseinkarbalaei/fab-02-infrastructure-utilities/releases/download/v0.3.0/Fab-Start-02-Public-Source.zip)

This second Fab Start presentation explains the evolution of microfabrication, crystallography, wafer manufacturing and quality measurement. The repository retains its historical name; the actual subject is wafer engineering.

## Open it
Download the offline ZIP, extract it, and open `index.html` in Chrome or Edge. The presentation works offline and includes a separate Persian landscape presenter script. No account, installation, server or internet connection is required for the deck. Linked sources require internet.

- 58 slides and 77 unique referenced sources; 21 ordinary interactive 3D models, six independent procedural virtual-lab instruments with 35 distinct stages, nine parameter sweeps and four original silent films (190 s total).
- Historical evidence, idealized quantitative models and published measured data are labeled separately.
- Space/PageUp navigate, with stable fullscreen and automatic visual motion. Workshop: WASD/arrow keys, pointer-drag camera and E to inspect equipment. Optional sound and reduced-motion controls are available. All films play inline; independent MP4s are also in the ready ZIP.

![Actual interactive crystal slide](docs/media/miller.jpg)
![Actual virtual laboratory](docs/media/mission.jpg)
![Actual procedural CZ apparatus](docs/media/workshop-cz-stage.jpg)
![Actual upgraded FZ 3D slide](docs/media/fz-normal-1366.jpg)
![Actual upgraded wafer production slide](docs/media/waferfinish-normal-1366.jpg)

## Update v0.3.0
Rebuilt the virtual wafer engineering workshop as a compact original research-laboratory reconstruction with distinct enclosed apparatus, doors, visible physical process states, material sample continuity, free station access and collision-aware first-/third-person cameras. Improved physical models for thermionic emission, planar processing, etch, doping, crystal seed and axial wafer sampling. Simplified visual controls, justified Persian text, added a genuine FZ photograph and retained previously approved four movies and quantitative data. v0.1.0 and v0.2.0 remain immutable.

## Previous update v0.2.0
New 3D cutaways for CZ and FZ, an eight-stage FZ film, an eight-stage fully 3D wafer-finishing film, and expanded slide explanations. All four films support H.264 MP4 and VP9 WebM offline, explicit manual play, selectable stages and slow playback, with an MP4 download option if the browser cannot decode. The original v0.1.0 release is preserved.

## Build
The lightweight Git tree contains original software and documentation; use the full source ZIP for all assets and an exact complete build. Extract the archive, run `npm ci --prefix deps`, make `node_modules` point to `deps/node_modules` (symlink on Unix or directory junction on Windows), run `python build.py`, and rename/copy `Fab-Start-02-Crystal-to-Wafer.html` to `index.html`. Use `node deps/speaker-pdf.mjs` to regenerate the presenter PDF. See [architecture](docs/ARCHITECTURE.md), [QA](docs/QA.md) and [asset rights](docs/ASSET-LICENSES.md).

Run independent tests: `node tests/models.mjs`, `node tests/lab-navigation.test.mjs`, `python python/reference-model-audit.py` (NumPy), `python python/review_added_models.py` and compile `cpp-verify/wafer_reference.cpp` with C++17. Models are educational, not process recipes or production specifications.

MIT applies to original software code only. Text, original visuals and films, third-party media and fonts have separate rights; see [license scope](LICENSE-SCOPE.md).
