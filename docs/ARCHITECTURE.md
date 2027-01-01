# Architecture
- src/lesson.js: 58 educational routes and speaker notes; src/sources.js: primary and documentary reference registry.
- src/app.js, src/style.css and src/shell.html: offline RTL navigation, keyboard, modal sources and focus management.
- src/models.mjs: independent pure numerical model functions; src/graphics.js: parameter plots; src/scenes.js: 21 Three.js views; `src/workshop.js`, `src/lab-apparatus.js`, `src/lab-navigation.mjs`: compact laboratory, 6 independent instruments and 35 stateful process stages, shared deterministic navigation/collision and first-/third-person camera.
- src/motion.js, src/{cz,fz,wafer-process}-geometry.js and motion/: original 3D process models, inline dual-codec film playback, chapters, source reproduction.
- build.py: embeds rights-reviewed local assets and pinned dependencies. Complete source ZIP is needed to rebuild; the Git tree is lightweight.
- deps/speaker-pdf.mjs: landscape Persian speaker notes; tests, Python and C++ independent scientific checks.
