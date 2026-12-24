// Geometry smoke checks for the four actual board layouts, independent of browser zoom.
const assert = require('node:assert/strict');
const Game = require('./src/engine.js');
const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm');
const art = vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'src/art.js'), 'utf8') + '\nArt', {
  Game,
});
const distance = ([x, y], [u, v]) => Math.hypot(x - u, y - v);
const close = (a, b) => assert(Math.abs(a - b) < 1e-6, `${a} vs ${b}`);
let total = 0, contacts = 0;
for (let map = 0; map < 4; map++) {
  const s = Game.create(map, []),
    m = Game.maps[map];
  const gates = [];
  for (const d of Object.values(s.doors)) {
    const a = art.hinge(map, d), b = art.hinge(map, s.doors[`${d.to}>${d.from}`]);
    close(distance(a.point, b.point), 0);
    close(Math.cos((a.angle - b.angle) * Math.PI / 180), -1);
    const curved = d.from === 4 || d.to === 4;
    close(Math.hypot(...a.point), curved ? 188 : m.count === 2 ? 0 : m.fort ? 326 : 246);
    const normal = art.at(a.angle, 1);
    const target = d.to === 4 ? [0, 0] : art.at(art.rotation(map, d.to), 326);
    assert(normal.reduce((sum, v, i) => sum + v * (target[i] - a.point[i]), 0) > 0);
    gates.push(a.point.map((x, i) => x + normal[i] * 38));
    // Inspect actual SVG commands for the door and its hit region in all three states.
    for (const state of ['locked', 'closed', 'open']) {
      d.state = state;
      const body = art.board(s).split(`data-id="${d.id}"`)[1].split('</g>')[0];
      const paths = [...body.matchAll(/<path d="([^"]+)"/g)];
      for (const [i, w] of [46, 22].entries()) {
        const p = paths[i][1];
        if (!curved) assert(p.startsWith(`M${-w} 0 H${w} V`));
        else {
          const arc = p.match(/^M(-?\d+) (\S+) A188 188 0 0 ([01]) (\d+) (\S+) V/);
          assert(arc, p);
          close(+arc[1], -w); close(+arc[4], w);
          close(+arc[2], +arc[5]); close(+arc[3], d.to === 4 ? 0 : 1);
          for (const x of [-w, w]) {
            const pt = [a.point[0] - normal[1] * x - normal[0] * arc[2],
              a.point[1] + normal[0] * x - normal[1] * arc[2]];
            close(Math.hypot(...pt), 188);
          }
        }
      }
      contacts++;
    }
  }
  for (let i = 0; i < gates.length; i++)
    for (let j = i + 1; j < gates.length; j++) assert(distance(gates[i], gates[j]) >= 75.999);
  for (let k = 1; k <= 3; k++) {
    const { span, edge, mid, y } = art.ramp(map, k);
    close(Math.hypot(edge, span), 484);
    close(y(span), edge);
    close(y(-span), edge);
    close(y(0), mid);
  }
  for (let n = 0; n <= 6; n++) {
    for (let mask = 0; mask < 2 ** n; mask++) {
      for (const c of s.crew)
        Object.assign(c, {
          base: 3,
          flag: true,
          guns: Array.from({ length: n }, (_, i) => ((mask >> i) & 1) + 1),
        });
      const markup = art.board(s),
        slots = [
          ...markup.matchAll(
            /transform="translate\(([^ ]+) ([^)]+)\) scale\(([^)]+)\)" class="piece" data-slot="(\d+)" data-army="(\d+)"/g,
          ),
        ];
      assert.equal(slots.length, (n + 1) * m.count);
      let last;
      for (const result of slots) {
        const [, x, y, k, j, id] = result.map(Number),
          a = (art.rotation(map, id) * Math.PI) / 180;
        close(art.ramp(map, 3).y(x), y);
        const width = j === 0 ? 40 : s.crew[id].guns[j - 1] === 2 ? 24 : 19;
        const left = x - k * (j === 0 && map === 0 && id === 0 ? 3 : width),
          right = x + k * (j === 0 && !(map === 0 && id === 0) ? 3 : width);
        if (j > 0) assert(right < last.left || left > last.right, 'overlapping pieces');
        last = { left, right };
        for (const u of [left, right])
          for (const v of [y, y + k * 87]) {
            const p = [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a)];
            assert(Math.hypot(...p) < 484 && (!m.fort || Math.hypot(...p) > 188));
            for (const g of gates) assert(distance(p, g) > 40, `gate contact: map ${map}, slot ${j}`);
          }
      }
      total++;
    }
  }
}
console.log(`${contacts} gate states and ${total} loadouts: aligned walls, hit paths, flags and cannons`);
