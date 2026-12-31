// The page (public/app.js) against the data it has to show. The script runs in a browser and exports nothing, so its
// tables of labels are read from the part of the file above the first function that needs a page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ENUMS, ROOT } from '../scripts/lib/seed.mjs';
import { callState } from '../src/lib/calls.js';

const read = (f) => fs.readFileSync(`${ROOT}/${f}`, 'utf8');
const app = read('public/app.js');
const snap = JSON.parse(read('public/snapshot.json'));
const world = JSON.parse(read('public/world.json'));
const upTo = app.indexOf('const state = {');
const page = new Function(`${app.slice(0, upTo)}; return { CAT, KIND, SPECIES, REGION, INTERVENTION, APPROACH, STATUS, EVENT_TYPE, ZOOMS, ZOOM_FOR, countryName, currentCallState };`)();

test('every tag the data may use has a label on the page', () => {
  for (const [name, dict, values] of [['category', page.CAT, ENUMS.categories], ['kind', page.KIND, ENUMS.kind], ['species', page.SPECIES, ENUMS.species], ['region', page.REGION, ENUMS.regions],
    ['intervention', page.INTERVENTION, ENUMS.interventions], ['approach', page.APPROACH, ENUMS.approach], ['status', page.STATUS, ENUMS.status]]) {
    assert.ok(values?.length, `no ${name} values in ENUMS`);
    assert.deepEqual(values.filter((v) => !dict[v]), [], `${name} without a label`);
  }
  assert.deepEqual([...new Set(snap.events.map((e) => e.type))].filter((t) => !page.EVENT_TYPE[t]), []);
});

test('every country in the data has a shape or a dot on the world map, and a name', () => {
  const drawn = new Set([...world.land, ...world.dots].map((x) => x.c));
  const used = [...new Set(snap.entities.flatMap((e) => e.countries || []))];
  assert.ok(used.length > 50);
  assert.deepEqual(used.filter((c) => !drawn.has(c)), [], 'add these to SMALL in scripts/build-world.mjs');
  assert.deepEqual(used.filter((c) => page.countryName(c) === c), []);
});

test('every zoom button and every region has a window on the map', () => {
  for (const [id] of page.ZOOMS) assert.equal(world.zoom[id]?.length, 3, id);
  for (const r of Object.keys(page.REGION)) if (r !== 'global') assert.ok(world.zoom[page.ZOOM_FOR[r] || r], r);
});

test('a funding call opens and closes on its dates, in the Worker and on the page alike', () => {
  const at = Date.parse('2026-12-30T12:00:00Z');
  const call = (event_date, deadline, call_state = null) => ({ type: 'open_call', event_date, deadline, call_state });
  for (const [ev, want] of [
    [call('2026-09-03', '2026-12-31'), 'open'],
    [call('2027-01-04', '2027-01-17'), 'forthcoming'],
    [call('2027-02', '2027-03-19'), 'forthcoming'],
    [call('2027-01-04', '2027-01-17', 'open'), 'forthcoming'],
    [call('2026-04-20', '2027-09-23', 'forthcoming'), 'open'],
    [call('2026-09', null, 'forthcoming'), 'forthcoming'],
    [call('2026-09-03', '2026-12-28', 'open'), 'closed'],
    [call('2026-09-03', '2027-02-01', 'closed'), 'closed'],
    [call('2026-11-05', null), 'rolling-or-unstated'],
    [call(null, null, 'open'), 'open'],
  ]) {
    assert.equal(callState(ev, at), want, JSON.stringify(ev));
    // The page starts from the state the Worker worked out earlier.
    assert.equal(page.currentCallState({ ...ev, call_state: callState(ev, at - 60_000) }, at), want, `page: ${JSON.stringify(ev)}`);
  }
  const later = Date.parse('2027-01-05T00:00:00Z');
  const ev = call('2027-01-04', '2027-01-17');
  assert.equal(page.currentCallState({ ...ev, call_state: callState(ev, at) }, later), 'open', 'a snapshot from before the opening day');
});
