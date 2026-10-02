# Wangsit Nursyahada — 3D Portfolio

An interactive 3D portfolio: a Three.js room with a working retro computer. The monitor runs **Wangsit95**, a small Windows 95-style OS built with React.

- `src/` — the 3D scene (Three.js, TypeScript, webpack)
- `os/` — the OS shown on the monitor (Vite + React + TypeScript). Portfolio content lives in `os/src/data/profile.ts`.
- `static/` — models, textures and audio for the 3D scene

## Development

```bash
npm install && npm --prefix os install

# OS on http://localhost:3000
npm --prefix os run dev

# 3D scene on http://localhost:8080 — open with ?dev so the monitor loads the OS dev server
npm run dev
```

## Production build

```bash
npm run build   # builds the OS into static/os, then the 3D site into public/
```

## Credits

The 3D scene is based on [henryjeff/portfolio-website](https://github.com/henryjeff/portfolio-website) by Henry Heffernan, used under the MIT License (see `LICENSE.md`). The OS in `os/` is an original implementation.
