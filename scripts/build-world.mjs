// Draws public/world.json, the country shapes of the World map view. The file is committed: rerun this only to
// change the projection or the level of detail.
//   npm i --no-save d3-geo@3 topojson-client@3 topojson-simplify@3 world-atlas@2 i18n-iso-countries@7
//   node scripts/build-world.mjs
// Shapes: Natural Earth 1:110m (public domain), through the world-atlas package. Projection: Natural Earth I,
// on a 1000 x 490 canvas. `land` holds one path a country; `dots` marks places too small to have a shape.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import * as topojson from 'topojson-client';
import * as simplify from 'topojson-simplify';
import iso from 'i18n-iso-countries';

const atlas = createRequire(import.meta.url)('world-atlas/countries-110m.json');
const detail = simplify.presimplify(atlas);
const world = simplify.simplify(detail, simplify.quantile(detail, 0.35));
const shapes = topojson.feature(world, world.objects.countries);
shapes.features = shapes.features.filter((f) => f.properties.name !== 'Antarctica');

const projection = geoNaturalEarth1().fitExtent([[4, 4], [996, 486]], shapes);
const draw = geoPath(projection).digits(0);
const BY_NAME = { Kosovo: 'XK' };
const land = shapes.features.map((f) => ({ c: (f.id && iso.numericToAlpha2(f.id)) || BY_NAME[f.properties.name] || '', d: draw(f) })).filter((l) => l.d);
// Fiji straddles the date line: drop the crumbs on the far left.
for (const l of land) if (l.c === 'FJ') l.d = l.d.split('M').filter((ring) => parseInt(ring, 10) > 900).map((ring) => `M${ring}`).join('');

const SMALL = { SG: [103.8, 1.35], HK: [114.2, 22.3], MO: [113.5, 22.2], MT: [14.4, 35.9], BH: [50.6, 26], MU: [57.6, -20.3], MV: [73.5, 4.2], SC: [55.5, -4.7], CV: [-23.6, 15.1],
  BB: [-59.5, 13.2], LC: [-61, 13.9], GD: [-61.7, 12.1], AG: [-61.8, 17.1], CW: [-69, 12.2], AW: [-70, 12.5], KM: [43.9, -11.9], ST: [6.6, 0.2], AD: [1.5, 42.5], LI: [9.5, 47.2], MC: [7.4, 43.7], SM: [12.4, 43.9],
  GI: [-5.35, 36.1], JE: [-2.1, 49.2], GG: [-2.6, 49.5], IM: [-4.5, 54.2], FO: [-6.9, 62], WS: [-172, -13.8], TO: [-175.2, -21.2], GU: [144.8, 13.4], PF: [-149.5, -17.7] };
const drawn = new Set(land.map((l) => l.c));
const dots = Object.entries(SMALL).filter(([c]) => !drawn.has(c)).map(([c, at]) => { const [x, y] = projection(at); return { c, x: Math.round(x), y: Math.round(y) }; });

// The zoom windows: [x, y, width]; height is always 0.49 of the width.
const zoomTo = (w, s, e, n) => {
  const xs = []; const ys = [];
  for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) { const [x, y] = projection([w + ((e - w) * i) / 10, s + ((n - s) * j) / 10]); xs.push(x); ys.push(y); }
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const width = Math.max(x1 - x0, (y1 - y0) / 0.49);
  return [Math.round((x0 + x1) / 2 - width / 2), Math.round((y0 + y1) / 2 - width * 0.245), Math.round(width)];
};
const zoom = { world: [0, 0, 1000], europe: zoomTo(-11, 35, 42, 70), africa: zoomTo(-19, -36, 52, 38), asia: zoomTo(34, -11, 148, 52), 'latin-america': zoomTo(-112, -56, -34, 32), 'north-america': zoomTo(-140, 16, -52, 62), oceania: zoomTo(108, -48, 180, 0) };

const out = path.resolve(import.meta.dirname, '../public/world.json');
fs.writeFileSync(out, JSON.stringify({ land, dots, zoom }));
console.log(`${land.length} countries, ${dots.length} dots, ${fs.statSync(out).size} bytes`);
