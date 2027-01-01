# Fab Start 02 · From Microfabrication to Wafer Engineering

![Original conceptual project cover](docs/media/project-poster.svg)

*Original conceptual cover; actual application screenshots appear below.*

[![Scientific checks](https://github.com/Hosseinkarbalaei/fab-02-infrastructure-utilities/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Hosseinkarbalaei/fab-02-infrastructure-utilities/actions/workflows/ci.yml)

[فارسی](README.fa.md) · Independent educational project by **Hosseinkarbalaei**.

[**Download the complete offline presentation**](https://github.com/Hosseinkarbalaei/fab-02-infrastructure-utilities/releases/download/v0.1.0/Fab-Start-02-Public-Offline.zip) · [Editable full source ZIP](https://github.com/Hosseinkarbalaei/fab-02-infrastructure-utilities/releases/download/v0.1.0/Fab-Start-02-Public-Source.zip)

This second Fab Start presentation explains the evolution of microfabrication, crystallography, wafer manufacturing and quality measurement. The repository retains its historical name; the actual subject is wafer engineering.

## Open it
Download the offline ZIP, extract it, and open `index.html` in Chrome or Edge. The presentation works offline and includes a separate Persian landscape presenter script. No account, installation, server or internet connection is required for the deck. Linked sources require internet.

- 58 slides and 66 referenced sources; 21 interactive 3D models, six model-driven virtual-lab stations, nine parameter sweeps, three original silent films (102 s total).
- Historical evidence, idealized quantitative models and published measured data are labeled separately.
- Space/arrow keys navigate, with interactive focus, zoom, video controls and fullscreen. Reduced-motion controls are available.

![Actual interactive crystal slide](docs/media/miller.jpg)
![Actual virtual laboratory](docs/media/mission.jpg)

## Build
The lightweight Git tree contains original software and documentation; use the full source ZIP for all assets and an exact complete build. Extract the archive, run `npm ci --prefix deps`, make `node_modules` point to `deps/node_modules` (symlink on Unix or directory junction on Windows), run `python build.py`, and rename/copy `Fab-Start-02-Crystal-to-Wafer.html` to `index.html`. Use `node deps/speaker-pdf.mjs` to regenerate the presenter PDF. See [architecture](docs/ARCHITECTURE.md), [QA](docs/QA.md) and [asset rights](docs/ASSET-LICENSES.md).

Run independent tests: `node tests/models.mjs`, `python python/reference-model-audit.py` (NumPy), `python python/review_added_models.py` and compile `cpp-verify/wafer_reference.cpp` with C++17. Models are educational, not process recipes or production specifications.

MIT applies to original software code only. Text, original visuals and films, third-party media and fonts have separate rights; see [license scope](LICENSE-SCOPE.md).
