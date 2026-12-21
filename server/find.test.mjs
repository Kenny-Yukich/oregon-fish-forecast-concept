// The site's search (v2/assets/find.js): names, towns and misspellings, on the site's real data.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const ctx = vm.createContext({window: {}});
for (const f of ['data/waters.js', 'data/map.js', 'data/places.js', 'v2/assets/find.js']) vm.runInContext(readFileSync(new URL('../' + f, import.meta.url), 'utf8'), ctx);
const {ORFFFind, ORFF_PLACES, ORFF_MAP, ORFF_DATA} = ctx.window;
const ids = q => Array.from(ORFFFind.search(q).list, x => x.w.id);

test('a town lists the waters nearest to it, closest first, with miles', () => {
  const madras = ORFFFind.search('Madras');
  assert.equal(madras.place, 'Madras');
  assert.ok(ids('madras').slice(0, 4).includes('lake-billy-chinook-crooked-arm'));
  const miles = Array.from(madras.list, x => x.miles);
  assert.deepEqual(miles, [...miles].sort((a, b) => a - b));
  assert.equal(ids('maupin')[0], 'lower-deschutes-warm-springs-trout-creek');
  assert.ok(ORFFFind.search('fishing near bend').place === 'Bend' && ids('near Bend').length > 3);
  assert.equal(ORFFFind.search('mau').place, 'Maupin', 'the start of a town works when no water matches');
});
test('a water that shares a town’s name still comes first', () => {
  assert.equal(ids('sandy')[0], 'sandy-river-lewis-clark');
  assert.equal(ids('detroit')[0], 'detroit-lake-mongold');
  assert.equal(ids('coos bay')[0], 'coos-bay-boardwalk');
});
test('close spellings find the water or town; nonsense finds nothing', () => {
  assert.deepEqual(ids('metolious'), ['metolius-river-grandview']);
  assert.ok(ids('deshutes').length >= 4 && ids('deshutes').every(id => /deschutes/.test(id)));
  assert.equal(ORFFFind.search('prinevile').place, 'Prineville');
  assert.deepEqual(ids('zzzzzz'), []);
  assert.deepEqual(ids(''), []);
});
test('a fish and a town together list only waters with that fish', () => {
  for (const q of ['bend trout', 'trout near Bend', 'trout fishing in bend']) { const r = ORFFFind.search(q); assert.equal(r.place, 'Bend', q); assert.ok(r.list.length > 3 && Array.from(r.list).every(x => /trout/i.test(x.w.planning.target_species.join()))); }
});
test('names, reaches and species still match as before', () => {
  assert.equal(ids('wickiup')[0], 'wickiup-reservoir');
  assert.ok(ids('kokanee').length > 3 && ids('steelhead').length > 10);
  assert.equal(ORFFFind.search('trout').place, null);
});
test('every water has a position, and every town is in Oregon', () => {
  for (const w of ORFF_DATA.waters) assert.ok(ORFF_MAP.positions[w.id], w.id);
  for (const [t, [lat, lon]] of Object.entries(ORFF_PLACES)) assert.ok(lat > 41.9 && lat < 46.4 && lon > -124.7 && lon < -116.4, t);
});
