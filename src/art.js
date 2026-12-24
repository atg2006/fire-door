const Art = (() => {
  const icons = {
    book: 'M12 6 Q6 2 2 5 V19 Q6 16 12 20 Q18 16 22 19 V5 Q18 2 12 6 V20',
    full: 'M3 9 V3 H9 M15 3 H21 V9 M21 15 V21 H15 M9 21 H3 V15',
    arrow: 'M3 12 H21 M14 5 L21 12 14 19',
    back: 'M20 12 H4 M11 5 L4 12 11 19',
    x: 'M5 5 L19 19 M5 19 L19 5',
    ok: 'M4 12 L10 18 21 5',
    user: 'M8 8 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M4 21 a8 7 0 0 1 16 0 Z',
    bot: 'M3 7 H21 V20 H3 Z M12 3 V7 M8 12 V14 M16 12 V14 M1 12 V16 M23 12 V16',
    bolt: 'M14 2 L4 14 H11 L10 22 20 9 H13Z',
    base: 'M2 7 L12 2 22 7 12 12Z M2 12 L12 17 22 12 M2 17 L12 22 22 17',
    flag: 'M5 22 V3 Q8 1 13 4 Q16 6 21 4 V14 Q16 16 13 14 Q8 11 5 13',
    gun: 'M4 13 L3 8 19 3 22 10 13 13 M5 17 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M13 17 L21 20 M16 4 L18 11',
    upgrade: 'M5 12 L12 5 19 12 M5 20 L12 13 19 20',
    locked: 'M5 10 H19 V21 H5Z M8 10 V7 a4 4 0 0 1 8 0 V10 M12 15 V17',
    unlock: 'M5 10 H19 V21 H5Z M8 10 V7 a4 4 0 0 1 8 0 M12 15 V17',
    closed: 'M4 21 V10 a8 8 0 0 1 16 0 V21 Z M12 3 V21 M8 13 V15 M16 13 V15',
    open: 'M2 20 H5 V4 H19 V20 H22 M5 4 L14 7 V22 L5 20 M10 14 V15',
    fire: 'M4 12 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M1 12 H7 M12 1 V7 M17 12 H23 M12 17 V23',
    log: 'M6 3 H21 V18 H8 Q8 22 5 22 Q2 22 2 18 H8 M6 18 V3 M5 22 H17 Q20 22 20 18 M10 8 H17 M10 12 H15',
    pause: 'M8 5 V19 M16 5 V19',
    play: 'M6 4 L20 12 6 20Z',
    speed: 'M2 5 L11 12 2 19Z M12 5 L21 12 12 19Z',
    swap: 'M3 8 H20 L15 3 M21 16 H4 L9 21',
    star: 'M12 2 L15 9 22 10 17 15 18 22 12 18 6 22 7 15 2 10 9 9Z',
  };

  const ink = '#692979',
    colors = ['#8538a0', '#286ab2', '#bf701a', '#188266'];
  const line = (d, color = ink, w = 6, fill = 'none', extra = '') =>
    `<path d="${d}" stroke="${color}" stroke-width="${w}" fill="${fill}" ${extra}/>`;
  const group = (transform, child, extra = '') => `<g transform="${transform}" ${extra}>${child}</g>`;
  const ring = (r, w = 7, fill = 'none', stroke = ink) =>
    `<circle r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const svg = (box, body, cls) =>
    `<svg viewBox="${box}" class="${cls}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${body}</svg>`;
  const icon = (k) =>
    svg(
      '0 0 24 24',
      line(icons[k] || icons.star, 'currentColor', 1.85, k === 'bolt' ? 'currentColor' : 'none'),
      'icon',
    );
  function flag(i) {
    return line('M0 1 Q-1 39 0 84', ink, 6) + line('M0 81 L37 61 0 43 Z', ink, 5, colors[i]);
  }
  const avatar = (i) => svg('-12 -8 67 101', group('translate(0 84) scale(1 -1)', flag(i)), 'flag');
  function hand(i) {
    const outline = [
      'M26 77 L16 62 Q8 55 13 39 L19 25 Q21 18 30 21 Q34 13 43 18 Q49 12 56 18 Q66 15 69 26 L73 42 Q79 58 64 72 L60 77 Q43 81 26 77Z',
      'M26 77 Q10 60 14 43 Q16 37 23 39 Q28 32 36 37 L26 15 Q23 3 34 7 L49 34 L60 10 Q68 3 71 14 L61 43 Q78 52 62 71 L57 77 Q40 81 26 77 Z',
      'M27 77 L6 45 Q6 33 16 40 L26 49 17 19 Q17 10 25 13 L37 38 33 9 Q35 1 42 7 L48 35 51 10 Q56 3 61 12 L60 37 69 22 Q77 17 78 26 L72 57 Q69 69 58 77 Q41 81 27 77Z',
    ][i];
    const detail = [
      'M30 21 L28 36 M43 18 L41 34 M56 18 L54 34 M71 40 Q54 31 33 38 Q26 46 39 49 L51 49 Q39 54 41 65',
      'M23 39 L32 50 M36 37 L43 46 M62 44 L40 47 Q31 53 44 57 L54 57 L49 65',
      'M26 49 Q46 40 54 60 M65 47 Q57 44 51 53',
    ][i];
    return svg(
      '0 0 86 88',
      line(outline, ink, 3.5, '#fffdf9') + line(detail, ink, 3.1) + line('M25 74 Q41 79 59 74', ink, 2),
      'hand',
    );
  }
  // Everything uses the same local frame. At rotation 0 the army is north, +y points inwards.
  const R = 484,
    core = 188,
    origins = [-90, 180, 180, 225];
  const rotation = (map, id) => origins[map] + (id * 360) / Game.maps[map].count;
  const at = (angle, dist) => [
    Math.sin((angle * Math.PI) / 180) * dist,
    -Math.cos((angle * Math.PI) / 180) * dist,
  ];
  function sector(map, id) {
    const m = Game.maps[map],
      a = rotation(map, id),
      h = 180 / m.count;
    return (
      `M${at(a - h, R)} A${R} ${R} 0 0 1 ${at(a + h, R)} ` +
      (m.fort ? `L${at(a + h, core)} A${core} ${core} 0 0 0 ${at(a - h, core)} Z` : 'L0 0Z')
    );
  }
  function frame(map, weight) {
    const m = Game.maps[map];
    let body = '';
    for (let i = 0; i < m.count; i++)
      body += line(
        `M${at(rotation(map, i) + 180 / m.count, m.fort ? core : 0)} L${at(rotation(map, i) + 180 / m.count, R)}`,
        ink,
        weight,
      );
    return body + ring(R, weight + 1) + (m.fort ? ring(core, weight) : '');
  }
  const mini = (map) =>
    svg('-535 -535 1070 1070', frame(map, 46) + (map >= 2 ? ring(54, 0, ink) : ''), 'mini');
  // A barrel starts exactly at y=0. The two rims are drawn with the same ellipse, not a stretched icon.
  function cannon(n, i, floor, len = 72) {
    const radius = n === 1 ? 16 : 10;
    const color = colors[i] || ink;
    let body = '';
    for (let j = 0; j < n; j++) {
      const r = radius,
        offset = (j - (n - 1) / 2) * 23;
      const l = floor(offset - r),
        h = floor(offset + r);
      body += group(
        `translate(${offset} 0)`,
        line(`M${-r} ${l} L${-r} ${len} H${r} V${h}`, ink, 5, '#fffdfc') +
          line(`M${-r + 5} ${l + 8} V${len - 10}`, color, 3.4, 'none', 'opacity=".4"') +
          `<ellipse cy="${len}" rx="${r}" ry="7" fill="white" stroke="${ink}" stroke-width="5"/>`,
      );
    }
    return body;
  }
  // Each arc shares both endpoints with the perimeter. Evaluate that very same quadratic at a slot's x.
  function ramp(map, level) {
    const span = [310, 266, 250, 245][map] * [0.44, 0.74, 1][level - 1];
    const depth = [175, 153, 125, 125][map] * [0.31, 0.65, 1][level - 1];
    const edge = -Math.sqrt(R * R - span * span),
      mid = -R + depth;
    return {
      span,
      edge,
      mid,
      y: (x) => mid + (edge - mid) * (x / span) ** 2,
      path: `M${-span} ${edge} Q0 ${2 * mid - edge} ${span} ${edge}`,
    };
  }
  function buildings(map, c) {
    const team = colors[c.id],
      angle = rotation(map, c.id),
      top = ramp(map, 3);
    let body = '';
    for (let k = c.base; k >= 1; k--) {
      const b = ramp(map, k);
      body += line(
        `${b.path} A${R} ${R} 0 0 0 ${-b.span} ${b.edge}Z`,
        'none',
        0,
        team,
        'fill-opacity=".075"',
      );
      body += line(b.path, ink, 6);
    }
    const count = Number(c.flag) + c.guns.length;
    const step = [76, 64, 57, 57][map],
      direction = map === 0 && c.id === 0 ? -1 : 1;
    for (let j = 0; j < count; j++) {
      const x = (j - (count - 1) / 2) * step * direction,
        y = top.y(x);
      const scale = map === 0 ? 1.26 : map === 1 ? 1.12 : 1;
      const floor = (dx) => (top.y(x + scale * dx) - y) / scale;
      const sketch =
        j === 0 ? group(`scale(${-direction} 1)`, flag(c.id)) : cannon(c.guns[j - 1], c.id, floor);
      body += group(
        `translate(${x} ${y}) scale(${scale})`,
        sketch,
        `class="piece" data-slot="${j}" data-army="${c.id}"`,
      );
    }
    if (count) body += line(top.path, ink, 6);
    return group(`rotate(${angle})`, body, `class="buildings"`);
  }
  function central(s) {
    const held = s.fort != null;
    const stripes = line('M-29 -8 H29 M-29 13 H29', ink, 5);
    const shape =
      line('M-29 -42 Q-32 -3 -29 51 M29 -42 Q32 0 29 51', ink, 6, 'white') +
      `<ellipse cy="-41" rx="29" ry="12" fill="white" stroke="${ink}" stroke-width="6"/>` +
      stripes;
    return group(
      'translate(0 0)',
      ring(core - 5, 0, held ? colors[s.fort] + '14' : '#fffdfa') +
        (held
          ? group('translate(-33 0)', shape) + group('translate(26 49) scale(1 -1)', flag(s.fort))
          : shape),
      'class="central-art"',
    );
  }
  // Both directions start at the wall itself. Local -y points into the defending territory.
  function hinge(map, d) {
    const m = Game.maps[map];
    if (d.from === 4 || d.to === 4) {
      const a = rotation(map, d.from === 4 ? d.to : d.from);
      return { angle: a + (d.to === 4 ? 180 : 0), point: at(a, core), curve: d.to === 4 ? -1 : 1 };
    }
    if (m.count === 2) return { point: [0, 0], angle: d.to === 0 ? -90 : 90, curve: 0 };
    const sign = (d.from + 1) % m.count === d.to ? 1 : -1;
    const a = rotation(map, d.to) - (sign * 180) / m.count;
    return { point: at(a, m.fort ? 326 : 246), angle: a + sign * 90, curve: 0 };
  }
  // Start each silhouette on the exact line or arc of the wall, not the tangent chord.
  function sill(curve, width) {
    if (!curve) return `M${-width} 0 H${width}`;
    const y = curve * (core - Math.sqrt(core * core - width * width));
    return `M${-width} ${y} A${core} ${core} 0 0 ${curve > 0 ? 1 : 0} ${width} ${y}`;
  }
  function gateShape(state, color, curve) {
    const base = sill(curve, 22);
    if (state === 'locked')
      return (
        line(`${base} V-31 H-22 Z`, color, 5.4, '#fffcf6') +
        line('M-14 -31 V-39 C-14 -59 14 -59 14 -39 V-31', color, 6) +
        line('M0 -19 V-11', color, 6)
      );
    if (state === 'open')
      return (
        line(`${base} V-10 H-22 Z`, '#198562', 5, '#d8f5de') +
        line('M-22 -10 L6 -51 L17 -44 L-9 -10 Z', '#198562', 5, '#d8f5de')
      );
    return line(`${base} V-47 Q0 -49 -22 -47 Z`, color, 5.2, '#fffefa') + line('M10 -24 h1', color, 8);
  }
  function door(s, d, hot, preview) {
    const { point, angle, curve } = hinge(s.map, d);
    const color = colors[Game.owner(s, d.to)] || ink;
    const highlight = hot || s.guard?.action.via === d.id;
    const shade = highlight ? line(`${sill(curve, 32)} V-32 a32 32 0 0 0 -64 0 Z`, '#df9718', 4, '#ffe691') : '';
    const label = `${s.names[d.from]} → ${s.names[d.to]} · ${{ locked: '上锁', closed: '关闭', open: '开启' }[d.state]}`;
    const target = preview
      ? ''
      : `class="gate clickable" tabindex="0" role="button" data-do="gate" data-id="${d.id}" aria-label="${label}"`;
    return group(
      `translate(${point}) rotate(${angle})`,
      (preview ? '' : `<title>${label}</title>`) +
        (preview ? '' : line(`${sill(curve, 46)} V-74 H-46 Z`, 'none', 0, 'transparent', 'class="gate-hit"')) +
        `<g class="ink-only">${shade}${gateShape(d.state, color, curve)}</g>`,
      target,
    );
  }
  function tag(s, c, active) {
    const angle = rotation(s.map, c.id),
      [x, y] = at(angle, s.map === 0 ? 556 : s.map === 3 ? 589 : c.id === 0 ? 546 : 576);
    const name = s.names[c.id],
      col = colors[c.lord];
    const w = name.length === 3 ? 57 : 38;
    return group(
      `translate(${x} ${y})`,
      (active ? line(`M${-w} 12 Q-2 6 ${w} 8`, '#ffe68b', 26) : '') +
        `<text text-anchor="middle" dy=".34em" fill="${col}" font-size="43" font-weight="bold">${name}</text>`,
      'class="map-name"',
    );
  }
  function blast() {
    return (
      line(
        'M-8 -60 L6 -24 48 -46 33 -7 68 12 25 19 30 53 -8 28 -48 55 -32 14 -68 2 -24 -12 Z',
        ink,
        6,
        '#ffe17b',
      ) + line('M-19 -81 l-8 -25 M61 -48 l17 -15 M64 45 l21 11 M-71 -31 l-23 -10', ink, 6)
    );
  }
  function fly(s, pulse, speed) {
    const anchor = (id) => (id === 4 ? [0, 0] : at(rotation(s.map, id), s.map < 2 ? 234 : 302));
    const start = anchor(pulse.from),
      end = anchor(pulse.id);
    const d = `M${start} Q${(start[0] + end[0]) / 2} ${(start[1] + end[1]) / 2 - 130} ${end}`;
    return `<g class="shot" style="--duration:${285 / speed}ms"><g class="roundshot">${ring(17, 4, ink, 'white')}<animateMotion path="${d}" dur="${285 / speed}ms" fill="freeze"/></g>${group(`translate(${end})`, group('scale(.85)', blast(), 'class="flash"'))}</g>`;
  }
  function previewShot() {
    return (
      line('M-181 34 Q-58 -228 102 -75', ink, 5, 'none', 'stroke-dasharray="16 19"') +
      group('translate(77 -96)', ring(15, 4, ink) + line('M-9 -4 l4 -4', 'white', 4)) +
      group('translate(145 -38) scale(.73)', blast())
    );
  }
  function board(s, { preview = false, active = null, hot = new Set(), pulse = null, speed = 1 } = {}) {
    let ground = '',
      marks = '',
      text = '',
      walls = '';
    for (const c of s.crew) {
      const col = colors[c.lord],
        angle = rotation(s.map, c.id);
      const desc = `${s.names[c.id]} · ${c.alive ? `地基 ${c.base}，炮 ${c.guns.length}，行动点 ${c.ap}` : `${s.names[c.lord]}占领`}`;
      const attr = preview
        ? ''
        : `class="region clickable" tabindex="0" role="button" aria-label="${desc}" data-do="info" data-id="${c.id}"`;
      ground += line(
        sector(s.map, c.id),
        'none',
        0,
        col,
        `fill-opacity="${active === c.id ? 0.071 : 0.018}" ${attr}`,
      );
      if (c.alive) marks += buildings(s.map, c);
      else
        marks += group(
          `translate(${at(angle, 320)})`,
          `<rect x="-103" y="-38" width="206" height="76" rx="12" fill="white" stroke="${col}" stroke-width="4" stroke-dasharray="8 9"/><text fill="${col}" text-anchor="middle" font-size="34" dy=".34em">${s.names[c.lord]}占领</text>`,
        );
      if (!preview) text += tag(s, c, c.id === active);
    }
    if (Game.maps[s.map].fort)
      ground += group(
        'translate(0 0)',
        central(s),
        preview
          ? ''
          : 'class="clickable stronghold" tabindex="0" role="button" data-do="info" data-id="4" aria-label="中央三管炮"',
      );
    for (const d of Object.values(s.doors)) walls += door(s, d, hot.has(d.id), preview);
    const fx = preview && s.map === 0 ? previewShot() : pulse?.kind === 'hit' ? fly(s, pulse, speed) : '';
    return `<svg class="battlefield" role="group" aria-label="${Game.maps[s.map].title}棋盘" viewBox="${preview ? '-510 -510 1020 1020' : '-630 -600 1260 1200'}" stroke-linecap="round" stroke-linejoin="round">${ground}<g class="ink-only">${marks}${text}</g>${walls}<g class="ink-only">${frame(s.map, 7)}${fx}</g></svg>`;
  }
  function example(map) {
    const s = Game.create(map, []);
    for (const c of s.crew) {
      c.base = c.id === 2 ? 2 : 3;
      c.flag = c.base === 3;
      c.guns = c.flag ? [c.id === 1 && map !== 0 ? 2 : 1] : [];
    }
    if (map === 0) s.doors['0>1'].state = 'open';
    return board(s, { preview: true });
  }
  return { colors, icon, avatar, hand, mini, board, example, hinge, ramp, rotation, at };
})();
