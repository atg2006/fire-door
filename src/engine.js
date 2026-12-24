// Rules are independent of the DOM. A route is always directed: source > destination.
const Game = (() => {
  const FORT = 4;
  const maps = [
    {
      title: '双人对决',
      count: 2,
      fort: false,
      tip: '一墙之隔，先打开对方的门，再开炮。',
      armies: ['左军', '右军'],
    },
    {
      title: '三人平分',
      count: 3,
      fort: false,
      tip: '三方平分阵地，两面都要守。',
      armies: ['下军', '左军', '右军'],
    },
    {
      title: '三人混战',
      count: 3,
      fort: true,
      tip: '三方围攻中央，抢下三管炮，一炮三伤。',
      armies: ['下军', '左军', '右军'],
    },
    {
      title: '四人经典',
      count: 4,
      fort: true,
      tip: '隔着中央不能直击对角，先夺炮台或占邻地。',
      armies: ['左下军', '左上军', '右上军', '右下军'],
    },
  ];
  const namesFor = (map) => [...maps[map].armies, ...Array(4 - maps[map].count).fill(''), '中央炮台'];
  const hands = ['石头', '剪刀', '布'];
  const labels = {
    base: '修地基',
    flag: '插旗',
    gun: '造炮',
    upgrade: '升双管',
    open: '开门',
    shut: '关门',
    lock: '上锁',
    unlock: '开锁',
    take: '夺取炮台',
    fire: '开炮',
    pass: '结束回合',
  };
  const gate = (from, to) => `${from}>${to}`;
  const living = (s) => s.crew.filter((c) => c.alive);
  const owner = (s, z) => (z === FORT ? s.fort : s.crew[z].lord);
  const note = (s, text) => {
    s.log.unshift({ round: s.round, text });
    s.log.length = Math.min(s.log.length, 100);
  };
  function create(map, bots) {
    const { count, fort } = maps[map];
    const s = {
      names: namesFor(map),
      map,
      round: 1,
      phase: 'pick',
      actor: null,
      fort: null,
      guard: null,
      log: [],
      doors: {},
      picks: {},
      crew: [],
    };
    function link(a, b) {
      for (const [from, to] of [
        [a, b],
        [b, a],
      ]) {
        const id = gate(from, to);
        s.doors[id] = { id, from, to, state: to === FORT ? 'locked' : 'closed' };
      }
    }
    for (let id = 0; id < count; id++) {
      s.crew.push({ id, lord: id, bot: !!bots[id], alive: true, ap: 0, base: 0, flag: false, guns: [] });
      if (count > 2 || id === 0) link(id, (id + 1) % count);
      if (fort) link(id, FORT);
    }
    note(s, `${maps[map].title}开战，各军从空阵地开始。`);
    return s;
  }
  function score(picks) {
    let high = 0,
      winner = null;
    for (const [id, a] of Object.entries(picks)) {
      const net = Object.values(picks).reduce((n, b) => n + [0, 1, -1][(b - a + 3) % 3], 0);
      if (net > high) {
        high = net;
        winner = Number(id);
      } else if (net === high) winner = null;
    }
    return winner;
  }
  function pick(s, id, hand) {
    if (s.phase !== 'pick' || !s.crew[id]?.alive || s.picks[id] != null || ![0, 1, 2].includes(hand))
      return false;
    s.picks[id] = hand;
    if (living(s).every((c) => s.picks[c.id] != null)) {
      s.actor = score(s.picks);
      s.phase = 'reveal';
      if (s.actor !== null) {
        s.crew[s.actor].ap++;
        note(s, `${s.names[s.actor]} 赢得猜拳，行动点 +1。`);
      } else note(s, '猜拳平局，本轮重新出拳。');
    }
    return true;
  }
  function reveal(s) {
    if (s.phase !== 'reveal') return;
    s.phase = s.actor === null ? 'pick' : 'move';
    s.picks = {};
  }
  function advance(s, pass = false) {
    if (living(s).length === 1) {
      s.phase = 'finish';
      note(s, `${s.names[s.actor]} 赢得胜利！`);
      return;
    }
    if (pass || !s.crew[s.actor].ap) {
      s.actor = null;
      s.phase = 'pick';
      s.round++;
    } else s.phase = 'move';
  }
  function doorActions(s, d, id) {
    const mine = owner(s, d.to) === id;
    const invade =
      d.to === FORT ? d.from === id && !mine : s.crew[d.to].alive && !mine && owner(s, d.from) === id;
    if (d.state === 'locked') return mine || invade ? ['unlock'] : [];
    if (d.state === 'open') return mine ? ['shut'] : [];
    return mine ? ['lock'] : invade ? ['open'] : [];
  }
  // Generate only legal choices. Rendering, keyboard and AI all use the same list.
  function options(s) {
    if (s.phase !== 'move') return [];
    const id = s.actor,
      c = s.crew[id],
      out = [{ type: 'pass' }];
    if (!c.ap || !c.alive) return out;
    if (c.base < 3) out.push({ type: 'base' });
    if (!c.flag && c.base === 3) out.push({ type: 'flag' });
    if (c.flag && c.guns.length < 6) out.push({ type: 'gun' });
    if (c.guns.includes(1)) out.push({ type: 'upgrade' });
    for (const d of Object.values(s.doors)) {
      for (const type of doorActions(s, d, id)) out.push({ type, via: d.id });
      if (d.state !== 'open' || owner(s, d.from) !== id || owner(s, d.to) === id) continue;
      if (d.to === FORT) {
        if (d.from === id && c.guns.length) out.push({ type: 'take', via: d.id });
      } else if (s.crew[d.to].alive) {
        const powers = d.from === FORT ? [3] : [...new Set(c.guns)];
        for (const power of powers) out.push({ type: 'fire', via: d.id, power });
      }
    }
    return out;
  }
  function damage(s, a) {
    const target = s.doors[a.via].to,
      v = s.crew[target],
      lost = [];
    for (let n = 0; n < a.power && v.alive; n++) {
      if (v.guns.length) lost.push(v.guns.pop() === 2 ? '双管炮' : '单管炮');
      else if (v.flag) {
        v.flag = false;
        lost.push('旗');
      } else if (v.base) {
        v.base--;
        lost.push('地基');
      } else lost.push('空阵地');
      if (v.base === 0) v.alive = false;
    }
    note(s, `${s.names[s.actor]} 命中 ${s.names[target]}：${lost.join('、')}。`);
    if (!v.alive) {
      for (const z of s.crew) if (z.lord === target) z.lord = s.actor;
      if (s.fort === target) s.fort = null;
      note(s, `${s.names[target]} 出局，阵地归 ${s.names[s.actor]} 接管。`);
    }
  }
  function react(s, cost) {
    if (s.phase !== 'guard' || ![0, 1, 2].includes(cost)) return false;
    const { id, action } = s.guard,
      c = s.crew[id];
    if (c.ap < cost) return false;
    if (cost) {
      c.ap -= cost;
      s.doors[action.via].state = cost === 2 ? 'locked' : 'closed';
      note(s, `${s.names[id]} 抢先关门${cost === 2 ? '并上锁' : ''}。`);
      if (action.type === 'fire') {
        s.crew[s.actor].ap++;
        note(s, '炮击落空，退还 1 行动点。');
      }
    } else if (action.type === 'fire') damage(s, action);
    s.guard = null;
    advance(s);
    return true;
  }
  function act(s, input) {
    const a = options(s).find(
      (x) => x.type === input.type && x.via === input.via && x.power === input.power,
    );
    if (!a) return false;
    const c = s.crew[s.actor],
      name = s.names[c.id],
      d = s.doors[a.via];
    if (a.type === 'pass') {
      note(s, `${name} 保留 ${c.ap} 点，结束回合。`);
      advance(s, true);
      return true;
    }
    c.ap--;
    switch (a.type) {
      case 'base':
        c.base++;
        break;
      case 'flag':
        c.flag = true;
        break;
      case 'gun':
        c.guns.push(1);
        break;
      case 'upgrade':
        c.guns[c.guns.indexOf(1)] = 2;
        break;
      case 'take':
        s.fort = c.id;
        break;
      case 'fire':
        break;
      default:
        d.state = { open: 'open', lock: 'locked', unlock: 'closed', shut: 'closed' }[a.type];
    }
    if (a.type !== 'fire')
      note(
        s,
        `${name} ${labels[a.type]}${d && a.type !== 'take' ? `（${s.names[d.from]} → ${s.names[d.to]}）` : ''}。`,
      );
    if (a.type === 'open' || a.type === 'fire') {
      const id = owner(s, d.to);
      if (id != null && id !== c.id && s.crew[id].ap > 0) {
        s.guard = { id, action: a };
        s.phase = 'guard';
        return true;
      }
      if (a.type === 'fire') damage(s, a);
    }
    advance(s);
    return true;
  }
  function defend(s, random = Math.random) {
    const v = s.crew[s.guard.id];
    if (v.base <= 1 || v.ap >= 3) return Math.min(2, v.ap);
    if (v.ap === 2) return random() < 0.8 ? 2 : 1;
    return random() < 0.55 ? 1 : 0;
  }
  function plan(s) {
    const all = options(s),
      c = s.crew[s.actor];
    const get = (type) => all.find((a) => a.type === type),
      pass = get('pass');
    if (!c.guns.length) return get('base') || get('flag') || get('gun') || pass;
    const strength = (v) => v.base + Number(v.flag) + v.guns.length;
    const targets = living(s)
      .filter((v) => v !== c)
      .sort((a, b) => strength(a) - strength(b));
    const shots = all
      .filter((a) => a.type === 'fire')
      .sort(
        (a, b) =>
          b.power - a.power || strength(s.crew[s.doors[a.via].to]) - strength(s.crew[s.doors[b.via].to]),
      );
    const breach = (d) => all.find((a) => a.via === d.id && ['unlock', 'open'].includes(a.type));
    if (maps[s.map].fort && s.fort !== c.id) {
      const path = s.doors[gate(c.id, FORT)],
        cost = { locked: 3, closed: 2, open: 1 }[path.state];
      if (s.fort === null || (!shots.length && c.ap > cost)) {
        if (c.ap >= cost) return get('take') || breach(path);
        if (!shots.length && !get('shut')) return pass;
      }
    }
    if (c.ap >= 2 && !c.guns.includes(2)) return get('upgrade');
    if (c.ap >= 2 && c.guns.length < 2) return get('gun');
    if (shots.length) return shots[0];
    if (c.ap >= 2) {
      for (const v of targets) {
        const paths = Object.values(s.doors).filter((d) => d.to === v.id && owner(s, d.from) === c.id);
        paths.sort(
          (a, b) =>
            Number(b.from === FORT) - Number(a.from === FORT) ||
            Number(a.state === 'locked') - Number(b.state === 'locked'),
        );
        for (const d of paths) if (breach(d)) return breach(d);
      }
    }
    return get('shut') || (c.ap > 1 && get('lock')) || pass;
  }
  return {
    FORT,
    maps,
    namesFor,
    hands,
    labels,
    create,
    living,
    owner,
    score,
    pick,
    reveal,
    options,
    act,
    react,
    plan,
    defend,
  };
})();
if (typeof module !== 'undefined') module.exports = Game;
