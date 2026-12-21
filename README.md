# Rescue Ready — installable web game

A single-page 3D game that installs on a phone's home screen and plays with no connection.
Everything it needs is in this folder; nothing is loaded from anyone else's server.

## Put it online

Upload the **contents** of this folder to any static host, over HTTPS. The whole thing is
about 1.5 MB, and the game itself is 1.2 MB of that.

- **Netlify** — netlify.com/drop, drag the folder onto the page. Free, and gives you a URL in seconds.
- **Cloudflare Pages** — Workers & Pages → Create → Pages → Upload assets. Free.
- **A subdomain of the shop** — point `game.rescueready.shop` at whichever host you used.
  (Shopify can't host this itself: a service worker has to be served from the same domain as
  the page, and Shopify serves uploaded files from its own CDN domain. A subdomain is the way.)

Then link it from the store: a "Play the game" button on the home page and in the footer.

Nothing in this folder names a particular address, so it is correct wherever you put it and
there is nothing to edit before or after you move it. `netlify.toml` and `_headers` set the
caching for the two hosts above: the game and the engine are held for a year, the page and the
service worker are re-checked every time, so an update is never stuck behind an old copy.

## How people install it

- **Android / Chrome** — a banner offers to install it. Otherwise: ⋮ menu → *Add to Home screen*.
- **iPhone / Safari** — Share → *Add to Home Screen*. (Safari only offers this from Safari itself.)

Either way it gets the paw icon, opens full-screen with no address bar, and from then on it
works in a tunnel, on a plane, or with the data turned off.

## What is here

| | |
|---|---|
| `index.html` | the whole game, 600 KB |
| `assets/three.min.js` | the 3D engine (three.js r128), 600 KB |
| `assets/*.woff2`, `fonts.css` | the two typefaces, 60 KB |
| `manifest.webmanifest` | the name, icons and colours the phone uses |
| `sw.js` | keeps a copy on the phone so it opens offline |
| `icon-*.png`, `apple-touch-icon.png` | the home-screen icons |
| `shot-*.jpg` | shown in the Android install prompt |
| `social.jpg` | the picture a shared link shows |
| `netlify.toml`, `_headers` | caching and security headers for Netlify and Cloudflare |

## Updating it

Re-run `build.py` and upload the folder again. `sw.js` is stamped with a hash of the game, so
phones pick up the new version by themselves: the next time someone opens it online they get the
old copy instantly and the new one downloads behind it, and the load after that is the new game.
