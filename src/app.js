'use strict';
const root = document.querySelector('#app'),
  paper = document.querySelector('#paper');
const { maps, namesFor, hands, labels, FORT, living, owner, options } = Game;
const { icon, colors } = Art;
let names;
const avatars = colors.map((_, i) => Art.avatar(i));
const portrait = (id) => `<span class="portrait" style="--team:${colors[id]}">${avatars[id]}</span>`;
const badge = (ap) => `<span class="ap">${icon('bolt')}${ap}</span>`;
const nameOf = (c) => names[c.id] + (c.bot ? ' · 电脑' : '');
const logo = document.querySelector('#titleArt').innerHTML;
const rulesBtn = `<button class="plain" data-do="rules">${icon('book')}玩法说明</button>`;
const fullscreen = document.fullscreenEnabled
  ? `<button class="round" data-do="full" aria-label="切换全屏">${icon('full')}</button>`
  : '';
const settings = { map: 0, bots: [false, true, true, true] };
let s = null,
  timer,
  speed = 1,
  tab = 'build',
  paused = false,
  pulse = null;
function lobby() {
  clearTimeout(timer);
  s = null;
  paused = false;
  const m = maps[settings.map];
  names = namesFor(settings.map);
  const modePicker = maps
    .map(
      (item, id) =>
        `<button class="mode" data-do="map" data-id="${id}" aria-pressed="${id === settings.map}">${Art.mini(id)}<span>${item.title}</span><i>${icon('ok')}</i></button>`,
    )
    .join('');
  const seats = m.armies
    .map((name, id) => {
      const bot = settings.bots[id];
      return `<div class="seat" style="--team:${colors[id]}"><button class="army" data-do="seat" data-id="${id}" title="切换${name}的控制方式">${portrait(id)}${name}</button><div class="switch" role="group" aria-label="${name}控制方式">${['玩家', '电脑'].map((label, n) => `<button data-do="assign" data-id="${id}:${n}" aria-pressed="${bot === !!n}">${icon(n ? 'bot' : 'user')}${label}</button>`).join('')}</div></div>`;
    })
    .join('');
  root.innerHTML = `<div class="lobby"><div class="tools">${rulesBtn}${fullscreen}</div>
    <section class="cover"><h1>${logo}</h1><div class="sample">${Art.example(settings.map)}</div></section>
    <section class="config">
      <h2>选择模式</h2><div class="modes">${modePicker}</div>
      <p class="tip" aria-live="polite">${m.tip}</p>
      <h2>阵营设置</h2><div class="seats">${seats}</div>
      <button class="primary start" data-do="start">${settings.bots.slice(0, m.count).every(Boolean) ? '开始观战' : '开始对战'}${icon('arrow')}</button>
    </section></div>`;
}
function start() {
  s = Game.create(settings.map, settings.bots);
  names = s.names;
  paused = false;
  speed = 1;
  tab = 'build';
  pulse = null;
  root.innerHTML = `<div class="game">
  <header><button class="plain" data-do="home" aria-label="返回菜单">${icon('back')}<span>返回</span></button><h1>${logo}<span>${maps[s.map].title}</span><em id="round"></em></h1><nav><button class="round" data-do="pause" id="pause" aria-label="暂停或继续"></button><button class="plain" data-do="speed" id="speed" title="调整速度"></button><button class="plain" data-do="log" aria-label="战报">${icon('log')}<span>战报</span></button>${rulesBtn}${fullscreen}</nav></header>
  <div class="deck"><section class="table"><div id="map"></div><div class="legend"><span>${icon('open')}开门</span><span>${icon('closed')}关门</span><span>${icon('locked')}上锁</span><small>点门查看方向</small></div></section>
  <aside><div id="roster"></div><div id="panel"></div></aside></div></div>`;
  draw();
}
const route = (d) => `${names[d.from]} → ${names[d.to]}`;
const gateName = { locked: '上锁', closed: '关闭', open: '开启' };
const who = () =>
  s.phase === 'guard'
    ? s.guard.id
    : s.phase === 'pick'
      ? living(s).find((v) => s.picks[v.id] == null && !v.bot)?.id
      : s.actor;
const guns = ['', '单管炮', '双管炮', '三管炮'];
function board() {
  const active = who();
  const hot = new Set();
  if (s.phase === 'move' && !s.crew[active].bot && !paused) {
    for (const a of options(s)) if (a.via && section(a) === tab) hot.add(a.via);
  }
  document.querySelector('#map').innerHTML = Art.board(s, { active, hot, pulse, speed });
  document.querySelector('#roster').innerHTML =
    s.crew
      .map((c) => {
        const id = c.id,
          n = c.guns.filter((g) => g === 2).length;
        const info = c.alive
          ? `<span>地基 ${c.base}/3</span><span>${c.flag ? '有旗' : '无旗'}</span><span>炮 ${c.guns.length}${n ? ` · 双 ${n}` : ''}</span>${badge(c.ap)}`
          : `<span class="out">${names[c.lord]}占领</span>`;
        return `<button class="row ${id === active ? 'active' : ''}" data-do="info" data-id="${id}" style="--team:${colors[id]}"><b>${portrait(id)}${names[id]}</b>${info}</button>`;
      })
      .join('') +
    (maps[s.map].fort
      ? `<button class="fortline" data-do="info" data-id="4">${icon('fire')}中央三管炮　${s.fort === null ? '未占领' : names[s.fort] + '占领'}</button>`
      : '');
  pulse = null;
}
function section(a) {
  return ['fire', 'take'].includes(a.type) ? 'attack' : a.via ? 'doors' : 'build';
}
function describe(a) {
  const d = s.doors[a.via];
  if (a.type === 'fire') return `${guns[a.power]} · 打 ${names[d.to]}`;
  if (d) return `${labels[a.type]}　${route(d)}`;
  return labels[a.type];
}
function actionBtn(a, index) {
  const d = s.doors[a.via];
  return `<button class="choice" data-do="move" data-id="${index}">${icon({ lock: 'locked', shut: 'closed', take: 'flag' }[a.type] || a.type)}<span>${describe(a)}${a.type === 'fire' ? `<small>从${names[d.from]}发射 · ${a.power} 点伤害</small>` : ''}</span>${badge(1)}</button>`;
}
const guidance = (c) =>
  c.base < 3
    ? `再修 ${3 - c.base} 层地基就能插旗。`
    : !c.flag
      ? '地基已满，插旗后可以造炮。'
      : !c.guns.length
        ? '先造一门炮，再打开敌方的门。'
        : '先开敌方的门，再选择目标开炮。';
function movePanel(c) {
  const choices = options(s);
  const groups = { build: '建造', doors: '攻防', attack: '炮击' };
  const items = choices
    .map((a, i) => (a.type !== 'pass' && section(a) === tab ? actionBtn(a, i) : ''))
    .filter(Boolean);
  const hint =
    tab === 'doors'
      ? '箭头指向门主。开对方的门，关自己的门。'
      : tab === 'attack'
        ? '炮击只选一个目标，打空退回行动点。'
        : guidance(c);
  return `<div class="tabs">${Object.entries(groups)
    .map(
      ([k, v]) =>
        `<button data-do="tab" data-id="${k}" aria-pressed="${tab === k}">${icon({ build: 'base', doors: 'closed', attack: 'fire' }[k])}${v}</button>`,
    )
    .join('')}</div>
   <p class="note">${hint}</p><div class="actions">${items.join('') || `<div class="empty">${tab === 'build' ? '所有建筑已满级。' : tab === 'attack' ? (!c.guns.length && s.fort !== c.id ? '尚未造炮。' : '没有可攻击的目标，先在「攻防」中开锁或开门。') : '暂无可操作的门。'}</div>`}</div>
   <button class="primary pass" data-do="pass">留点结束回合 ${icon('arrow')}</button>`;
}
function controls() {
  const id = who(),
    c = s.crew[id];
  const human = c && !c.bot;
  const title = {
    pick: '秘密出拳',
    reveal: '猜拳揭晓',
    move: '指挥行动',
    guard: '紧急防守',
    finish: '对局结束',
  }[s.phase];
  const header = `<div class="paneltop">${c ? portrait(id) : icon('flag')}<div><small>${title}</small><h2>${c ? nameOf(c) : s.phase === 'pick' ? '等待出拳' : '平局，再来！'}</h2></div>${c ? badge(c.ap) : ''}</div>`;
  if (paused)
    return (
      header +
      `<div class="middle">${icon('pause')}<h2>对战暂停</h2><button class="primary" data-do="pause">继续对战</button></div>`
    );
  if (s.phase === 'finish')
    return `<div class="middle winner">${portrait(id)}<h2>${names[id]} 赢了！</h2><p>历经 ${s.round} 轮，守住了最后的阵地。</p><button class="primary" data-do="start">再来一局</button><button class="choice" data-do="home">返回菜单</button></div>`;
  if (s.phase === 'reveal')
    return (
      header +
      `<div class="results">${living(s)
        .map(
          (v) =>
            `<div class="${v.id === id ? 'won' : ''}">${portrait(v.id)}${names[v.id]} ${Art.hand(s.picks[v.id])} ${hands[s.picks[v.id]]}</div>`,
        )
        .join(
          '',
        )}</div><p class="note">${c ? `${names[id]} 获得 1 点行动点。` : '没有唯一赢家，本轮重新出拳。'}</p>`
    );
  if (s.phase === 'pick' && human)
    return (
      header +
      `<div class="pick"><h3>${living(s).filter((v) => !v.bot).length > 1 ? `请交给 ${names[id]}，其他人回避` : '这轮出什么？'}</h3><p>猜拳赢得行动点，攒下的点数可以防守。</p><div class="hands">${hands.map((h, i) => `<button data-do="pick" data-id="${i}">${Art.hand(i)}<strong>${h}</strong><kbd>${i + 1}</kbd></button>`).join('')}</div></div><div class="guide">${icon('flag')}<div><b>行动提示</b><p>${guidance(c)}</p></div></div>`
    );
  if (s.phase === 'guard') {
    const a = s.guard.action,
      d = s.doors[a.via];
    return (
      header +
      `<div class="defense"><h3>${names[s.actor]} ${a.type === 'fire' ? `发起 ${a.power} 点炮击` : '打开了门'}</h3><p>${route(d)}，${human ? '要拦下吗？' : '电脑正在决定…'}</p>${human ? [2, 1, 0].map((n) => `<button data-do="react" data-id="${n}" class="choice" ${n > c.ap ? 'disabled' : ''}>${['不防守', '立即关门', '关门并上锁'][n]}${n ? badge(n) : ''}</button>`).join('') : ''}</div>`
    );
  }
  if (s.phase === 'move' && human) return header + movePanel(c);
  return (
    header +
    `<div class="middle"><div class="waiting">${icon('flag')}</div>${s.phase === 'pick' ? '正在出拳…' : '电脑正在行动…'}</div>`
  );
}
function draw() {
  clearTimeout(timer);
  if (!s) return;
  document.querySelector('#round').textContent = `第 ${s.round} 轮`;
  document.querySelector('#pause').innerHTML = icon(paused ? 'play' : 'pause');
  document.querySelector('#speed').innerHTML = `${speed}×`;
  board();
  document.querySelector('#panel').innerHTML =
    controls() +
    `<button class="recent" data-do="log">${icon('log')}<span>${s.log[0].text}</span>${icon('arrow')}</button>`;
  schedule();
}
function schedule() {
  clearTimeout(timer);
  if (!s || paused || paper.open || s.phase === 'finish') return;
  const after = (ms, fn) => {
    timer = setTimeout(() => {
      fn();
      draw();
    }, ms / speed);
  };
  if (s.phase === 'reveal')
    return after(1450, () => {
      Game.reveal(s);
      tab = options(s).some((a) => section(a) === 'attack')
        ? 'attack'
        : s.crew[s.actor]?.guns.length
          ? 'doors'
          : 'build';
    });
  if (s.phase === 'pick') {
    if (who() == null)
      after(440, () => {
        for (const v of living(s)) if (v.bot) Game.pick(s, v.id, Math.floor(Math.random() * 3));
      });
    return;
  }
  if (!s.crew[who()].bot) return;
  if (s.phase === 'guard') after(760, () => respond(Game.defend(s)));
  else if (s.phase === 'move') after(850, () => perform(Game.plan(s)));
}
function perform(a) {
  if (!a || s.phase !== 'move') return;
  const id = s.actor;
  if (!Game.act(s, a)) return;
  if (s.phase !== 'guard' && a.type !== 'pass')
    pulse = {
      id: a.via ? s.doors[a.via].to : id,
      from: s.doors[a.via]?.from,
      kind: a.type === 'fire' ? 'hit' : 'rise',
    };
  if (a.type === 'open' && options(s).some((x) => section(x) === 'attack')) tab = 'attack';
}
function respond(cost) {
  const a = s.guard.action;
  if (!Game.react(s, cost)) return;
  if (!cost && a.type === 'fire') pulse = { id: s.doors[a.via].to, from: s.doors[a.via].from, kind: 'hit' };
  if (s.phase === 'move') tab = options(s).some((x) => section(x) === 'attack') ? 'attack' : 'doors';
}
function show(title, body) {
  clearTimeout(timer);
  paper.innerHTML = `<div class="paperhead"><h2 id="paperTitle">${title}</h2><button class="round" data-do="dismiss" aria-label="关闭">${icon('x')}</button></div><div class="paperbody">${body}</div>`;
  paper.showModal();
  paper.querySelector('.paperbody').scrollTop = 0;
}
const rules = `<h3>01　猜拳抢回合</h3><p>所有存活玩家秘密出拳。同屏多人请轮流操作。每赢一人记 +1，输一人记 −1，平手记 0。只有净胜分为正且独占第一的玩家得到 1 行动点并行动，否则重猜。</p>
<h3>02　从空阵地开始</h3><p>修满 3 层地基 → 插旗 → 造单管炮 → 升级双管炮。每步 1 点，最多 6 门炮。花光点数自动结束，手动结束可将点数存到以后。</p>
<h3>03　门有方向</h3><p>每道边界有两扇独立的门，门画在哪一侧就归哪一方。A → B 表示 A 可以打开 B 的门，B 负责关门和上锁。门锁着就先开锁，开着要先关门才能锁。每个操作花 1 点。</p>
<p>开门和炮击时，守方都能用存点应对：1 点关门或 2 点关门并上锁。开门费用不退；炮击被拦下则退回 1 点，进攻方可继续行动。</p>
<h3>04　占领与胜利</h3><p>从本阵地或占领区向相邻阵地射击，目标朝来路的门必须打开。每次开炮只花 1 点，单、双、三管炮分别造成 1、2、3 点伤害。只打一个目标，伤害不溢出。依次损失最新的炮、旗、地基。</p><p>空阵地挨炮或最后一层地基被打掉即出局。进攻者接管该阵地及其占领区，能管理当地的门，也能借道攻击。最后存活的玩家获胜。</p>
<h3>05　中央三管炮</h3><p>仅三人混战、四人经典有中央炮台。有炮后，开锁 → 打开中央朝本阵地的门 → 夺取炮台。夺取不改变门的状态。三管炮要先开目标朝中央的门，才能跨区打击。炮台不可摧毁，持有者出局后变为中立。</p>
<h3>操作</h3><p>1 / 2 / 3 出石头、剪刀、布；Enter 留点结束回合；Esc 关闭弹窗或回到建造。点击阵地和门查看详情。顶部可暂停、改变速度或查看战报。</p>`;
function detail(id) {
  if (id === FORT)
    return show(
      '中央三管炮',
      `<p>${s.fort === null ? '尚未被占领' : names[s.fort] + ' 正在驻守'} · 伤害 3</p><p>打通本阵地到中央的炮门并拥有一门炮，就能花 1 点夺取。占领后还需打开目标朝中央的内门才能射击。</p>`,
    );
  const c = s.crew[id];
  show(
    `${names[id]}阵地`,
    c.alive
      ? `<div class="paneltop">${portrait(id)}${nameOf(c)}${badge(c.ap)}</div><p>地基 ${c.base} / 3　${c.flag ? '已插旗' : '未插旗'}</p><p>单管炮 ${c.guns.filter((n) => n === 1).length}　双管炮 ${c.guns.filter((n) => n === 2).length}　合计 ${c.guns.length} / 6</p><p>辖区：${s.crew
          .filter((v) => v.lord === id)
          .map((v) => names[v.id])
          .join('、')}${s.fort === id ? '、中央炮台' : ''}</p>`
      : `<p>已被 ${names[c.lord]} 占领。</p>`,
  );
}
function gateInfo(key) {
  const d = s.doors[key],
    guard = owner(s, d.to);
  const list =
    s.phase === 'move' && !s.crew[s.actor].bot && !paused
      ? options(s)
          .map((a, i) => (a.via === key ? actionBtn(a, i) : ''))
          .join('')
      : '';
  show(
    route(d),
    `<p>门${gateName[d.state]} · ${guard === null ? '中立炮台' : names[guard] + ' 防守'}</p><p>这扇门只控制从${names[d.from]}到${names[d.to]}的进攻，反向通行另有一扇门。</p>${list || '<p>当前没有可执行的操作。</p>'}`,
  );
}
function doIt(key, val) {
  const n = Number(val);
  if (key === 'dismiss') return paper.close();
  if (key === 'full')
    return (
      document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
    ).catch(() => {});
  if (key === 'rules') return show('玩法说明', rules);
  if (key === 'map') {
    settings.map = n;
    return lobby();
  }
  if (key === 'seat') {
    settings.bots[n] = !settings.bots[n];
    return lobby();
  }
  if (key === 'assign') {
    const [id, bot] = val.split(':').map(Number);
    settings.bots[id] = Boolean(bot);
    return lobby();
  }
  if (key === 'start') return start();
  if (!s) return;
  if (key === 'leave') {
    paper.close();
    return lobby();
  }
  if (key === 'home')
    return s.phase === 'finish'
      ? lobby()
      : show(
          '返回菜单？',
          '<p>这局对战不会保存。</p><button data-do="leave" class="primary">结束对战并返回</button>',
        );
  if (key === 'log')
    return show(
      '对局战报',
      s.log.map((l) => `<div class="entry"><b>第 ${l.round} 轮</b>${l.text}</div>`).join(''),
    );
  if (key === 'gate') return gateInfo(val);
  if (key === 'info') return detail(n);
  if (key === 'pause') paused = !paused;
  else if (key === 'speed') speed = speed === 4 ? 1 : speed * 2;
  else if (paused || s.crew[who()]?.bot) return;
  else if (key === 'tab') tab = val;
  else if (key === 'pick' && s.phase === 'pick') Game.pick(s, who(), n);
  else if (key === 'react' && s.phase === 'guard') respond(n);
  else if (key === 'pass') perform({ type: 'pass' });
  else if (key === 'move') {
    if (paper.open) paper.close();
    perform(options(s)[n]);
  }
  draw();
}
document.addEventListener('click', (ev) => {
  const btn = ev.target.closest('[data-do]');
  if (btn && !btn.disabled) doIt(btn.dataset.do, btn.dataset.id);
  else if (ev.target === paper) {
    const r = paper.getBoundingClientRect();
    if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom)
      paper.close();
  }
});
paper.addEventListener('close', schedule);
document.addEventListener('keydown', (ev) => {
  if (!s || paper.open || ev.altKey || ev.metaKey || ev.ctrlKey) return;
  if (ev.target.matches('svg [role="button"]') && ['Enter', ' '].includes(ev.key)) {
    ev.preventDefault();
    if (!ev.repeat) doIt(ev.target.dataset.do, ev.target.dataset.id);
    return;
  }
  if (paused) return;
  if (s.phase === 'pick' && who() != null && /^[123]$/.test(ev.key)) {
    ev.preventDefault();
    if (!ev.repeat) doIt('pick', Number(ev.key) - 1);
  }
  if (s.phase === 'move' && !s.crew[s.actor].bot) {
    if (ev.key === 'Enter' && !ev.target.closest('button')) {
      ev.preventDefault();
      if (!ev.repeat) doIt('pass');
    }
    if (ev.key === 'Escape') doIt('tab', 'build');
  }
});
lobby();
