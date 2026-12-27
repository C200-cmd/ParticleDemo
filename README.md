![ParticleDemo](docs/banner.svg)

# ParticleDemo — Gesture-Controlled 3D Particles

**[▶ Live Demo](https://c200-cmd.github.io/ParticleDemo/)** · [Mirror](https://moli2003.dpdns.org/) · [中文说明](README.zh-CN.md)

Control thousands of glowing 3D particles with your **hand** (webcam), **mouse**, or **touch** — then turn **any text**, **any image**, or a **Grok-generated picture** into particles. Share a preset or text with a link, or save an image as a screenshot.

No build step. No CDN. Three.js and MediaPipe are fully self-hosted, so it runs anywhere, including networks where public CDNs are slow or blocked.

## Try it in 10 seconds

- **[Text particles — "你好世界"](https://c200-cmd.github.io/ParticleDemo/?model=text&text=%E4%BD%A0%E5%A5%BD%E4%B8%96%E7%95%8C)**
- **[Beating heart](https://c200-cmd.github.io/ParticleDemo/?model=heart&color=ff2e88)**
- **[Spiral galaxy](https://c200-cmd.github.io/ParticleDemo/?model=galaxy)**
- **[Christmas tree with falling snow](https://c200-cmd.github.io/ParticleDemo/?model=christmastree&color=00ff99)**

## Features

- **8 particle models** — nebula, fireworks, beating heart, flower, Christmas tree with snow, spiral galaxy, **custom text**, **custom image**
- **Hand tracking** (MediaPipe Hands, self-hosted): open palm expands, fist contracts, move to rotate, hold ✌ for half a second to switch models
- **No camera? No problem** — mouse move rotates, scroll wheel expands/contracts, number keys `1`–`8` switch models
- **Text → particles** — type anything (Chinese, English, emoji) and watch it form from thousands of particles
- **Image → particles** — upload a photo or logo; particles keep the original colors
- **Grok → particles** — bring your own xAI API key and generate an image with Grok Imagine, instantly rebuilt as particles (key stays in your browser session, never uploaded to us)
- **Shareable links** — model, text, color and density live in the URL; one click copies your creation's link
- **Screenshot export** — save your particle art as a PNG
- **Bloom glow**, rainbow hue flow, color / density / glow / speed controls, fullscreen, mobile responsive

## Controls

| Input | Action |
|---|---|
| Open palm / fist | Expand / contract particles |
| Move hand | Rotate model |
| Hold ✌ ~0.5s | Next model |
| Mouse move / touch drag | Rotate (no camera needed) |
| Scroll wheel | Expand / contract |
| Keys `1`–`8` | Switch model |
| Camera × | Stop capture and hand tracking |
| 打开摄像头 | Reopen the camera |

## URL parameters

```
?model=heart|nebula|fireworks|flower|christmastree|galaxy|text
&text=生日快乐        (for model=text)
&color=ff00aa        (hex, no #)
&density=8000        (1000–20000, steps of 500)
```

## Embed it

```html
<iframe src="https://c200-cmd.github.io/ParticleDemo/?model=text&text=Hello"
        width="100%" height="520" style="border:0;border-radius:16px"
        allow="camera"></iframe>
```

## Run locally

```bash
git clone https://github.com/C200-cmd/ParticleDemo.git
cd ParticleDemo
python -m http.server 8000
# open http://localhost:8000 and allow camera access (optional)
```

Camera access needs HTTPS or `localhost`. Everything else works without a camera.

## Privacy

- Hand tracking runs **entirely in your browser**; no video leaves your device.
- Uploaded images are processed locally and never uploaded.
- The optional Grok API key goes only to `api.x.ai`. When session storage is available, the tab remembers the key until you close it.

## Tech stack

- [Three.js](https://threejs.org/) — WebGL rendering, points, UnrealBloom post-processing
- [MediaPipe Hands](https://developers.google.com/mediapipe) — real-time hand landmarks, self-hosted assets
- Vanilla HTML / CSS / JS (ES modules) — zero build, zero dependencies to install

## Roadmap

- [ ] Audio-reactive particles (microphone / music file)
- [ ] More gestures (pinch to grab, two-hand scale)
- [ ] Record & export short video / GIF
- [ ] Preset gallery with community submissions

Ideas and pull requests are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) © C200-cmd

---

If ParticleDemo made you smile, a ⭐ helps more people find it.
