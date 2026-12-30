# Three.js subset for the sample film

`public/assets/vendor/three-film-0.185.1.min.js` is built from `entry.js`: an ES module with only the Three.js classes `public/assets/js/film/scene.js` uses, plus the bloom pass. Only the homepage loads it.

Rebuild it (Node 18+), from the repository root:

```bash
npm ci --prefix tools/three-film
```

```bash
npm run build --prefix tools/three-film
```

`package-lock.json` pins Three.js and esbuild. Keep the file under 180 KB gzipped.
