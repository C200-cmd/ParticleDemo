# ParticleDemo

Real-time 3D particle vision system with webcam hand tracking, built with Three.js and self-hosted MediaPipe Hands.

**Live Demo:** [https://c200-cmd.github.io/ParticleDemo/](https://c200-cmd.github.io/ParticleDemo/)

## Features

- **Hand Tracking Interaction** — Control 3D particle models via webcam gestures:
  - Open palm to expand particles / close fist to contract
  - Move hand left, right, up, or down to rotate the model in 3D
  - Hold a peace sign (✌️) for 0.5s to switch to the next particle model
  - Remove hand for smooth auto-rotation

- **6 3D Particle Presets**:
  - **Nebula** — Spherical misty particle cloud
  - **Fireworks** — Expanding particle bursts
  - **Heart** — Animated beating-heart particle model
  - **Flower** — Six-petal blooming flower
  - **Christmas Tree** — Starlight tree with falling snow
  - **Galaxy** — Three-arm spiral galaxy

- **Visual Effects & Controls**:
  - Bloom post-processing glow, rainbow particles, and deep-space background
  - Live controls for particle color, density (`1,000` – `20,000`), glow intensity, and rotation speed

- **UI & Compatibility**:
  - Built-in collapsible gesture guide sidebar
  - Mobile-responsive collapsible control panel
  - Fullscreen mode and resizable/toggleable camera preview window
  - Self-hosted MediaPipe Hands assets (`libs/mediapipe/`) for reliable loading on both desktop and mobile without MediaPipe CDN dependency

## Tech Stack

- **Three.js** — WebGL 3D rendering and particle systems
- **MediaPipe Hands (Self-Hosted)** — Real-time hand landmark tracking
- **HTML / CSS / Vanilla JS (ES Modules)** — Zero-build static web app

## Getting Started

### Online Demo

Visit [https://c200-cmd.github.io/ParticleDemo/](https://c200-cmd.github.io/ParticleDemo/) and allow camera access when prompted.

### Run Locally

1. Clone the repository:
```bash
git clone https://github.com/C200-cmd/ParticleDemo.git
cd ParticleDemo
```

2. Start a local HTTP server:
```bash
# Python 3
python -m http.server 8000

# or Node.js
npx serve
```

3. Open `http://localhost:8000` in a modern browser (Chrome, Edge, Safari, or Firefox) and allow webcam access.

## Project Structure

```text
ParticleDemo/
├── index.html          # Main HTML entry
├── css/                # Styles & responsive layout
├── js/                 # Three.js particle engine & gesture tracking
├── libs/mediapipe/     # Locally hosted MediaPipe Hands & landmark models
└── README.md           # Documentation
```

## License

MIT License
