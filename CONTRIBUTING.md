# Contributing

Thanks for your interest in ParticleDemo!

## Quick start

```bash
git clone https://github.com/C200-cmd/ParticleDemo.git
cd ParticleDemo
python -m http.server 8000
```

No build step and no dependencies to install — Three.js and MediaPipe are
vendored under `libs/`.

## Good first contributions

- A new particle preset (add it to `PARTICLE_CONFIG` in `js/app.js`, plus a
  button in `index.html` and an entry in the guide panel)
- A new gesture or keyboard shortcut
- Mobile / performance improvements
- Translations of the UI or README

## Guidelines

- Keep it zero-build and self-hosted: please don't add CDN links or npm
  dependencies.
- Animations must be based on the particles' original positions
  (`userData.basePositions`), not cumulative per-frame deformation, so shapes
  don't drift over time.
- Test with and without a camera, and on a narrow (mobile) viewport.
- Describe what you changed and how you tested it in the pull request.
