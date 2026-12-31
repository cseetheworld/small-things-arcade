# Small Things Arcade — GitHub Pages

Static export of the Small Things Arcade game by C · @csee_theworld.
No build step, no server: plain HTML, CSS and JavaScript, with every
image as its own file. All paths are relative (`./assets/...`), so it
works at a domain root or under a project subpath (`/<repo>/`).

## Structure

```
index.html      page markup for the menu and all 20 levels
style.css       all styles
game.js         all game logic (classic script, no modules)
icon.webp       favicon
.nojekyll       tells GitHub Pages to serve the folder as-is
assets/         every scene, card, sprite and QR image
```

The only external request is the Noto Sans web font from Google Fonts;
the QR cards link out to Instagram. Progress (unlocked levels, best
scores) is kept in the browser's localStorage.

## Publish on GitHub Pages

1. Create a repository and put the **contents of this folder** at its
   root (`index.html` must sit at the top level, not in a subfolder).
2. In the repo: **Settings → Pages → Build and deployment →
   Deploy from a branch**, pick the branch and `/ (root)`, save.
3. The game appears at `https://<username>.github.io/<repo>/`
   within a minute or two.
