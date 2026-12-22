// node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { FRAMEWORKS, CONTROLS, BLUEPRINTS, FILES, seat } = require('../blueprints.js');
const root = path.join(__dirname, '..');

test('every node stands inside its zone', () => {
  for (const b of BLUEPRINTS) {
    for (const n of b.nodes) {
      const z = b.zones.find((x) => x.id === n.zone);
      assert.ok(z, `${b.id}: ${n.id}`);
      assert.ok(n.x - 75 > z.x && n.x + 75 < z.x + z.w && n.y - 30 > z.y + 60 && n.y + 30 < z.y + z.h, `${b.id}: ${n.id}`);
    }
    for (const z of b.zones) assert.ok(b.nodes.some((n) => n.zone === z.id) && z.x + z.w <= 1200 && z.y + z.h <= 470, `${b.id}: ${z.id}`);
  }
});

test('every flow joins two nodes and says how and what', () => {
  for (const b of BLUEPRINTS) for (const [from, to, protocol, what] of b.flows) {
    assert.ok(b.nodes.some((n) => n.id === from) && b.nodes.some((n) => n.id === to), `${b.id}: ${from} to ${to}`);
    assert.ok(protocol && what, `${b.id}: ${from} to ${to}`);
  }
});

test('the controls exist and have a clause in every framework', () => {
  for (const c of CONTROLS) for (const [key] of FRAMEWORKS) assert.ok(c[key], `${c.id}: ${key}`);
  for (const b of BLUEPRINTS) for (const id of Object.keys(b.where)) assert.ok(CONTROLS.some((c) => c.id === id), `${b.id}: ${id}`);
});

test('the files on the page are the files in the folder', () => {
  assert.deepEqual(Object.keys(FILES).sort(), fs.readdirSync(path.join(root, 'files')).sort());
  for (const [name, f] of Object.entries(FILES)) assert.equal(f.body, fs.readFileSync(path.join(root, 'files', name), 'utf8'), name);
  for (const b of BLUEPRINTS) for (const n of b.files) assert.ok(FILES[n], `${b.id}: ${n}`);
});

test('the README carries the same clauses', () => {
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  for (const b of BLUEPRINTS) assert.ok(readme.includes(`**${b.name}**`), b.name);
  for (const c of CONTROLS) assert.ok(readme.includes(`| ${c.name} | ${FRAMEWORKS.map(([k]) => c[k]).join(' | ')} |`), c.name);
});

test('a search lands on a component, or on the flow that carries the word', () => {
  const of = (id) => BLUEPRINTS.find((b) => b.id === id), x = (id, n) => of(id).nodes.find((o) => o.id === n).x;
  assert.equal(seat(of('payments'), 'hsm'), x('payments', 'hsm'));
  assert.equal(seat(of('ot'), 'Modbus'), (x('ot', 'scada') + x('ot', 'plc')) / 2);
  assert.equal(seat(of('banking'), 'Kafka'), null);
});
