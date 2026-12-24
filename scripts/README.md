# How the profile pictures are made

Every picture in `assets/3d` is a three.js scene in `scripts/render/scenes`, rendered frame by frame in headless Chrome and packed into animated WebP.

```bash
cd scripts/render
npm install
node build.mjs                 # everything (about 20 minutes on a laptop GPU)
node build.mjs hero contact    # only some pictures
node build.mjs --pack hero     # pack again without rendering again
```

Node 20.11+ and Google Chrome. If Chrome isn't in its default Windows folder, set the `CHROME` environment variable to its path.

## Where things are

- `render/studio.js`: the camera and film. Each frame averages many passes with the lens, shutter and lamps moved slightly.
- `render/kit.js`: the shared set: lights, floor, and the ceramic, copper, graphite and titanium materials.
- `render/keycap.js`: keycaps, logos and printed legends.
- `render/scenes/`: one file per picture.
- `render/encode.mjs`: fades the edges into GitHub's dark page colour and packs the frames.
- `content.mjs`: the skills shown on the keyboard and listed in the README.

## Common edits

- **Change a project screenshot:** replace `assets/screens/<name>.webp` (16:9), adjust the `crop` and `parts` positions in `scenes/project.js`, then build that name.
- **Change a skill:** edit `content.mjs`, update the list in the main README, then build `keyboard`.

## Credits

Typeface: [Archivo](https://github.com/Omnibus-Type/Archivo), SIL Open Font License 1.1. Logos: Devicon, SVG Logos, theSVG, Simple Icons and Material Design Icons through [Iconify](https://iconify.design); each belongs to its owner.
