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

## Browser regression checks

- Open `?model=constructor`. The nebula should render. Deny camera access,
  disable session storage and check that mouse control and keys `1`–`7` work.
- Open `?model=text&text=Hello&density=8500&color=ff00aa` and copy the link.
  Reopen it and check the text, color and density. Save a PNG screenshot.
- Upload a bright image, switch to text, change density and press `8`.
  The original image colors should return. An all-black or damaged upload
  should leave the last good image available.
- Close the camera while permission is pending and again during tracking.
  Check that the capture indicator turns off and the camera button reopens
  the preview. A late permission response should leave a closed camera off.
- At a phone width, expand and collapse the controls, reopen the guide and
  verify that the close button works at all three camera sizes.
