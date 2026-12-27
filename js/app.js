/* Denimation store preview. Plain JavaScript, no build step.
   Every page is a function that returns HTML; the address hash picks the page. */
const $ = (s, el = document) => el.querySelector(s);
const root = document.documentElement;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} },
};
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const rs = n => 'Rs ' + n.toLocaleString('en-US');
const icon = (n, size = 24) => `<svg class="i" width="${size}" height="${size}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const byId = id => PRODUCTS.find(p => p.id === id);
const inseamsOf = p => p.inseams || INSEAMS;

/* Light and dark photos are both in the page; CSS shows one and lazy loading skips the other. */
const photo = (name, alt, { cls = '', light = 'l-' + name, dark = 'd-' + name, darkMobile } = {}) => {
  const tag = (mode, f) => `<img class="${mode} ${cls}" src="assets/img/${f}.webp" alt="${esc(alt)}" loading="lazy" decoding="async">`;
  const d = darkMobile ? `<picture><source media="(max-width:900px)" srcset="assets/img/${darkMobile}.webp">${tag('on-dark', dark)}</picture>` : tag('on-dark', dark);
  return tag('on-light', light) + d;
};

/* ---------- state ---------- */
let bag = store.get('dn-bag', []).filter(l => byId(l.id));
let order = null;
let pick = { waist: 32, inseam: store.get('dn-inseam', 30) };
let filters = { q: '', waist: '', fit: '', fabric: '', wash: '', sort: 'Featured' };
let landingFit = 'All';
let saved = store.get('dn-saved', []);
const FABRIC_PHOTO = { 'Heavy weight': ['l-heavy', 'weave'], 'Medium weight': ['l-medium', 'd-medium'], 'Cotton stretch': ['l-stretch', 'd-stretch'] };

const totals = lines => {
  const prices = lines.flatMap(l => Array(l.qty).fill(byId(l.id).price)).sort((a, b) => b - a);
  const paired = prices.slice(0, prices.length - prices.length % 2);
  const sum = a => a.reduce((x, y) => x + y, 0);
  const full = sum(prices), saving = Math.round(sum(paired) * PAIR_SAVING);
  return { count: prices.length, full, saving, total: full - saving };
};
const saveBag = () => {
  store.set('dn-bag', bag);
  const n = totals(bag).count;
  document.querySelectorAll('[data-count]').forEach(e => { e.textContent = n; e.hidden = !n });
  document.querySelectorAll('[data-act=bag]').forEach(e => e.setAttribute('aria-label', `Bag, ${n} ${n === 1 ? 'item' : 'items'}`));
};
const addLine = (id, waist, inseam) => {
  const l = bag.find(l => l.id === id && l.waist === waist && l.inseam === inseam);
  l ? l.qty++ : bag.push({ id, waist, inseam, qty: 1 });
  saveBag();
};

/* ---------- shared pieces ---------- */
const btn = (label, attrs, kind = 'primary') => attrs.startsWith('href') ? `<a class="btn ${kind}" ${attrs}>${label}</a>` : `<button type="button" class="btn ${kind}" ${attrs}>${label}</button>`;
const logo = `<a class="logo" href="#home" aria-label="Denimation, home"><svg viewBox="0 0 192 72" aria-hidden="true"><use href="#logo"/></svg></a>`;
const modeSwitch = `<button type="button" class="mode" role="switch" data-act="mode" aria-label="Dark mode" title="Switch light and dark mode"><span class="track"><span class="knob">${icon('sun', 16)}${icon('moon', 16)}</span></span></button>`;

const card = (p, style = '') => `
<article class="card" style="${style}">
  <div class="card-img"><a href="#${p.id}" tabindex="-1" aria-hidden="true">${photo(p.img, '')}</a>
    <button type="button" class="quick" data-act="quick" data-id="${p.id}" aria-label="Choose a size for ${p.name}">${icon('plus', 20)}</button></div>
  <p class="card-fabric">${p.fabric}${p.fabric.includes('weight') ? '<span class="wide-only"> denim</span>' : ''}</p>
  <h3><a href="#${p.id}">${p.name}</a></h3>
  <p>${rs(p.price)}</p>
</article>`;

const pills = (name, values, on, out = [], suffix = '') => `<div class="pills" role="group" aria-label="${name}">` + values.map(v =>
  `<button type="button" class="pill" data-act="${name}" data-v="${v}" aria-pressed="${v === on}" ${out.includes(v) ? 'disabled aria-label="' + v + ', sold out"' : ''}>${v}${suffix}</button>`).join('') + '</div>';

const NAV = [['Men', 'men'], ['Women', 'women'], ['Kids', 'kids'], ['Fabric', 'fabric'], ['About', 'about']];
const header = () => `
<div class="announce"><span class="wide-only">Cash on delivery <i>|</i> 7-day size exchange <i>|</i> Free hemming on every pair</span><span class="small-only">Free hemming and 7-day size exchange</span></div>
<header class="bar">
  <div class="bar-left">
    <button type="button" class="icon-btn small-only" data-act="menu" aria-label="Menu">${icon('list')}</button>
    <span class="small-only">${modeSwitch}</span>
    <span class="wide-only">${logo}</span>
    <nav class="wide-only" aria-label="Main">${NAV.map(([t, h]) => `<a href="#${h}">${t}</a>`).join('')}</nav>
  </div>
  <span class="small-only">${logo}</span>
  <form class="search wide-only" data-form="search" role="search">${icon('search', 18)}<input id="search-bar" name="q" type="search" aria-label="Search" placeholder="Search jeans, fits and washes" autocomplete="off"></form>
  <div class="bar-right">
    <span class="wide-only">${modeSwitch}</span>
    <span class="wide-only currency">PKR</span>
    <button type="button" class="icon-btn wide-only" data-soon="Accounts open with the live store." aria-label="Account">${icon('user')}</button>
    <button type="button" class="icon-btn small-only" data-act="search" aria-label="Search">${icon('search', 22)}</button>
    <button type="button" class="icon-btn bag-btn" data-act="bag" aria-label="Bag">${icon('bag')}<span class="count" data-count hidden></span></button>
  </div>
</header>`;
const checkoutHeader = () => `<header class="bar checkout-bar">${logo}<div class="bar-right">${modeSwitch}<span class="secure">${icon('lock', 18)}<span class="wide-only">Secure checkout</span></span></div></header>`;

const FOOT = [
  ['Shop', [['Men', 'href="#men"'], ['Women', 'href="#women"'], ['Kids', 'href="#kids"'], ['Bundles', 'href="#bundle"']]],
  ['Help', [['Size guide', 'data-act="finder"'], ['Free hemming', 'data-act="hemming"'], ['7-day size exchange', 'data-act="delivery"'], ['Track my order', 'data-soon="Order tracking opens with the live store."']]],
  ['Policies', [['Shipping', 'data-act="delivery"'], ['Privacy', 'data-soon="The client still has to supply this policy."'], ['Terms', 'data-soon="The client still has to supply this policy."']]],
];
const link = ([t, a]) => a.startsWith('href') ? `<a ${a}>${t}</a>` : `<button type="button" class="link" ${a}>${t}</button>`;
const contact = `<p>E-31, P&amp;T, Sector 31-D, Korangi Industrial Area, Karachi, Pakistan</p><a class="under" href="mailto:noaman@denimation.com">noaman@denimation.com</a>`;
const footer = () => `<footer class="foot">
  <div class="foot-top">
    <div class="foot-cols">
      ${[...FOOT.map(([h, l]) => [h, l.map(link).join('')]), ['Contact', contact + '<a class="under" href="mailto:noaman@denimation.com">Fabric and wholesale enquiries</a>']]
        .map(([h, body]) => `<details open><summary>${h}${icon('plus', 18)}</summary><div>${body}</div></details>`).join('')}
    </div>
    <form class="news" data-form="news"><h2>Hear about new washes first</h2><p class="wide-only">New fits, restocks in your size and care guides.</p>
      <div class="field-pill"><input id="news-email" type="email" required aria-label="Your email address" placeholder="Your email address"><button class="btn primary">Subscribe</button></div></form>
  </div>
  <div class="foot-bottom"><p>© 2026 Denimation International</p><ul class="pay">${['Cash on delivery', 'JazzCash', 'EasyPaisa', 'Raast', 'BaadMay', 'Card'].map(t => `<li>${t}</li>`).join('')}</ul></div>
  <svg class="wordmark" viewBox="0 0 1752 352" role="img" aria-label="Denimation"><use href="#wordmark"/></svg>
</footer>`;

/* ---------- landing ---------- */
const tile = (who, title, sub, alt) => `<a class="tile" id="tile-${who}" href="#${who}">${photo(who, alt)}<span class="tile-text"><span><strong>${title}</strong><small>${sub}</small></span><span class="go">${icon('arrow-right', 20)}</span></span></a>`;
const landingGrid = () => PRODUCTS.filter(p => landingFit === 'All' ? !p.who.includes('kids') : p.fit === landingFit).slice(0, 4).map(p => card(p)).join('');
const landing = () => `
<section class="hero">${photo('hero', 'Jeans at different hem lengths', { darkMobile: 'd-herom' })}
  <div class="hero-text"><h1>Jeans cut<br class="wide-only"> to<br class="small-only"> your length</h1>
    <p class="wide-only">Made by a Karachi denim maker. Choose your waist, tell us your inseam, and your pair arrives hemmed and ready to wear.</p>
    <p class="small-only">Pick your waist and inseam. We hem them before they ship.</p>
    <div class="row">${btn('Shop jeans', 'href="#jeans"', 'light')}${btn('Find your size', 'data-act="finder"', 'outline')}</div></div>
</section>
<section class="pad stack-36"><h2>Shop the family</h2>
  <div class="tiles">${tile('men', 'Men', 'Straight, slim and relaxed', 'Man in straight indigo jeans')}${tile('women', 'Women', 'High rise and wide leg', 'Woman walking in blue jeans')}${tile('kids', 'Kids', 'Made for growing and playing', 'Folded jeans in small sizes beside canvas shoes')}</div></section>
<section class="pad no-top stack-40"><div class="head-row"><h2>The first collection</h2>${pills('landing-fit', ['All', 'Straight', 'Slim', 'Relaxed', 'Wide leg'], landingFit)}</div>
  <div class="grid" id="landing-grid">${landingGrid()}</div>
  <div class="small-only">${btn('See all jeans', 'href="#jeans"', 'secondary wide')}</div></section>
<section class="hem-wrap" id="hemming"><div class="hem-card"><div class="hem-copy">
    <h2 class="big">Hemmed to your length, free</h2>
    <p class="lede wide-only">Most jeans come in one length. Ours are finished at the factory to the inseam you pick, so there is no trip to the tailor.</p>
    <p class="lede small-only">Pick an inseam from 28 to 34 inches. Your pair is finished at the factory, with no trip to the tailor.</p>
    <div class="wide-only"><p class="label">Choose your inseam</p>${pills('inseam', INSEAMS, pick.inseam, [], '"')}</div>
    ${btn('See how hemming works', 'data-act="hemming"')}</div>
  <div class="hem-photo">${photo('hem', 'A jeans leg being hemmed')}</div></div></section>
<section class="fabric" id="fabric"><div class="center"><h2>It starts with the fabric</h2><p class="wide-only">We make the denim as well as the jeans. Each pair tells you which cloth it is cut from.</p></div>
  <div class="fabrics">${[['Heavy weight', 'Firm at first, and it softens to your shape.'], ['Medium weight', 'The everyday denim, easy in any season.'], ['Cotton stretch', 'Gives when you move and holds its line.']]
    .map(([t, s]) => `<a class="fabric-card" href="#jeans" data-fabric="${t}"><span class="fabric-img">${photo('', t + ' denim up close', { light: FABRIC_PHOTO[t][0], dark: FABRIC_PHOTO[t][1] })}</span><span class="fabric-text"><strong>${t}</strong><span>${s}</span></span></a>`).join('')}</div>
  <div class="wide-only">${btn('Shop by fabric', 'href="#jeans"', 'light')}</div></section>
<section class="bundle" id="bundle"><div class="bundle-copy"><h2 class="big">Two pairs,<br>one better price</h2><p class="lede">Pick any two and the saving comes off in your bag. Each pair can have its own waist and inseam.</p>
    <p class="deal"><strong>${rs(8460)}</strong> <s>${rs(9400)}</s></p>${btn('Build your pair', 'href="#jeans"')}</div>
  ${card(byId('slim-washed-charcoal'))}${card(byId('straight-raw-indigo'))}</section>
<section class="about" id="about"><div class="about-main"><img class="about-photo" src="assets/img/about.webp" alt="Indigo yarn running through a loom" loading="lazy">
    <div><p class="kicker">About us</p><h2>Making denim in Karachi since 2001</h2>
      <p class="lede">Denimation International makes denim fabric and garments for men, women and children. For two decades our work has gone out to brands and wholesalers in the EU, the Middle East and Africa.</p>
      <p class="lede ink">This store is where you can buy it from us directly.</p></div></div>
  <div class="stand">${[['Quality control', 'Our own team checks fabric and garments at every stage.'], ['Fair prices', 'Top quality at a price that stays competitive.'], ['Customer service', 'A team with international experience, ready to help.'], ['Supply chain', 'Good raw material, sourced and processed by senior people.']].map(([t, s]) => `<div><h3>${t}</h3><p>${s}</p></div>`).join('')}</div></section>
<section class="waists"><h2>Shop your waist size</h2><div class="pills">${[28, 30, 31, 32, 33, 34, 36, 38, 40].map(w => `<a class="pill" href="#jeans" data-waist="${w}">${w}</a>`).join('')}</div>
  <button type="button" class="link denim" data-act="finder">Not sure? Measure a pair you already own</button></section>
<section class="props">${[['money', 'Cash on delivery', 'We confirm every order on WhatsApp first.'], ['exchange', '7-day size exchange', 'Wrong size? Swap it within a week.'], ['scissors', 'Free hemming', 'Choose your inseam when you order.'], ['lock', 'Pay your way', 'JazzCash, EasyPaisa, Raast, BaadMay or card.']]
    .map(([i, t, s]) => `<div><span class="disc">${icon(i)}</span><div><h3>${t}</h3><p>${s}</p></div></div>`).join('')}</section>`;

/* ---------- collection ---------- */
const AUD = { jeans: 'All', men: 'Men', women: 'Women', kids: 'Kids' };
const uniq = k => [...new Set(PRODUCTS.map(p => p[k]))];
const select = (k, label, opts) => `<label class="select ${filters[k] && k !== 'sort' ? 'on' : ''}"><span class="sr">${label}</span><select id="f-${k}" data-filter="${k}">${k === 'sort' ? '' : `<option value="">${label}</option>`}${opts.map(o => `<option value="${o}" ${String(filters[k]) === String(o) ? 'selected' : ''}>${k === 'sort' ? 'Sort: ' : ''}${o}</option>`).join('')}</select>${icon('caret-down', 14)}</label>`;
const collection = who => {
  const f = filters, words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
  let list = PRODUCTS.filter(p => (who === 'jeans' || p.who.includes(who)) && (!f.waist || (p.waists.includes(+f.waist) && !p.soldOut.includes(+f.waist)))
    && ['fit', 'fabric', 'wash'].every(k => !f[k] || p[k] === f[k])
    && words.every(w => `${p.name} ${p.fabric} ${p.fit} ${p.wash} ${p.who.join(' ')} jeans denim`.toLowerCase().includes(w)));
  if (f.sort === 'Price, low to high') list = [...list].sort((a, b) => a.price - b.price);
  if (f.sort === 'Price, high to low') list = [...list].sort((a, b) => b.price - a.price);
  const active = f.q || f.waist || f.fit || f.fabric || f.wash;
  const title = who === 'jeans' ? 'All jeans' : AUD[who];
  return `
<section class="col-head"><nav class="crumbs wide-only" aria-label="Breadcrumb"><a href="#home">Home</a><i>/</i><span>${title}</span></nav><h1>${title}</h1><p>Every pair is hemmed to your inseam at no charge.</p></section>
<div class="filters"><div class="pills">${Object.entries(AUD).map(([h, t]) => `<a class="pill" href="#${h}" ${h === who ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</div>
  <details class="filter-more" ${active || matchMedia('(min-width:901px)').matches ? 'open' : ''}><summary>${icon('sliders', 20)}Filter by waist, fit, wash</summary><div>
    ${select('waist', 'Waist', [22, 24, 26, 28, 30, 31, 32, 33, 34, 36, 38, 40])}${select('fit', 'Fit', uniq('fit'))}${select('fabric', 'Fabric', uniq('fabric'))}${select('wash', 'Wash', uniq('wash'))}</div></details>
  <p class="n">${list.length} ${list.length === 1 ? 'style' : 'styles'}</p>${select('sort', 'Sort', ['Featured', 'Price, low to high', 'Price, high to low'])}</div>
${active ? `<div class="active-row">${f.q ? `<p>Results for “${esc(f.q)}”</p>` : ''}<button type="button" class="link denim" data-act="clear">Clear filters</button></div>` : ''}
<section class="col-grid">${list.length ? `<div class="grid">${list.map((p, i) => card(p, `order:${i * 2}`)).join('')}${active || list.length < 6 ? '' : `<div class="promo"><h2>Pick two pairs and save</h2><p>Mix fits, washes and sizes.<span class="wide-only"> The saving comes off in your bag.</span></p>${btn('Build your pair', 'href="#bundle"', 'light')}</div>`}</div>`
    : `<div class="empty"><h2>No jeans match those choices</h2><p>Try another waist or wash, or see every style.</p>${btn('Clear filters', 'data-act="clear"')}</div>`}</section>`;
};

/* ---------- product ---------- */
const q = n => n + '"';
const product = p => {
  const ins = inseamsOf(p);
  if (!ins.includes(pick.inseam)) pick.inseam = ins[Math.floor(ins.length / 2)];
  if (!p.waists.includes(pick.waist) || p.soldOut.includes(pick.waist)) pick.waist = p.waists.find(w => !p.soldOut.includes(w) && w >= (p.who.includes('kids') ? 24 : 32));
  const who = p.who[0], raw = p.id === 'straight-raw-indigo', kids = who === 'kids';
  const more = raw ? [photo('pocket', 'Pocket and rivets up close'), photo('cuff', 'Hem stitching up close'), photo('men', 'The jeans worn')]
    : [photo(p.img, 'Waist up close', { cls: 'crop-top' }), photo(p.img, 'Hem up close', { cls: 'crop-hem' }), photo('', p.fabric + ' denim up close', { light: FABRIC_PHOTO[p.fabric][0], dark: FABRIC_PHOTO[p.fabric][1] })];
  const cols = [0, 1, 2, 3, 4, 5], heads = ['Size', 'Waist', 'Front rise', 'Thigh', 'Knee', 'Leg opening'];
  return `
<nav class="crumbs pad-x wide-only" aria-label="Breadcrumb"><a href="#home">Home</a><i>/</i><a href="#${who}">${AUD[who]}</a><i>/</i><span>${p.name}</span></nav>
<section class="product">
  <div class="gallery"><div class="shot main-shot">${photo(p.img, p.name + ', front')}<button type="button" class="save" data-act="save" data-id="${p.id}" aria-pressed="${saved.includes(p.id)}" aria-label="Save ${p.name}">${icon('heart', 22)}</button></div>${more.map(m => `<div class="shot">${m}</div>`).join('')}</div>
  <div class="dots small-only" aria-hidden="true"><i class="on"></i><i></i><i></i><i></i></div>
  <div class="buy">
    <div><p class="muted">${p.fabric}${p.fabric.includes('weight') ? ' denim' : ''}</p><h1>${p.name}</h1><p class="price"><strong>${rs(p.price)}</strong> <span class="muted wide-only">Tax included</span></p></div>
    <p class="lede desc">${p.text}</p>
    <div class="opt"><div class="opt-head"><p><b>Waist</b> <span id="waist-now">${q(pick.waist)}</span></p>${kids ? '' : '<button type="button" class="link denim" data-act="finder">Find your size</button>'}</div>${pills('waist', p.waists, pick.waist, p.soldOut)}</div>
    <div class="opt"><div class="opt-head"><p><b>Inseam</b> <span id="inseam-now">${q(pick.inseam)}, hemmed free</span></p>${kids ? '' : '<button type="button" class="link denim" data-act="finder">How to measure</button>'}</div>${pills('inseam', ins, pick.inseam)}
      <p class="note wide-only">${icon('scissors', 20)}Hemmed pairs can still be exchanged for another size within 7 days.</p></div>
    <div class="actions">${btn(`Add to bag, ${rs(p.price)}`, `data-act="add" data-id="${p.id}"`)}${btn('Add a second pair and save', `data-act="add-two" data-id="${p.id}"`, 'secondary')}</div>
    <ul class="assure"><li>${icon('money', 22)}Pay on delivery, or free delivery when you pay online</li><li>${icon('whatsapp', 22)}We confirm your order and hem length on WhatsApp</li><li>${icon('exchange', 22)}7-day size exchange<span class="small-only">, hemmed pairs too</span></li></ul>
    <div class="acc"><details open><summary>Fabric and wash care${icon('plus', 18)}${icon('minus', 18)}</summary><p>${p.care || `${p.fabric} denim, made by Denimation in Karachi. Wash inside out in cold water and dry in the shade.`}</p></details>
      <details><summary>Delivery and exchange${icon('plus', 18)}${icon('minus', 18)}</summary><p>Delivery is free when you pay online. Cash on delivery adds ${rs(COD_FEE)}. Swap for another size within 7 days, hemmed pairs included.</p></details></div>
  </div>
</section>
${kids ? '' : `<section class="measure"><div class="measure-copy"><h2>Measured flat, so you can compare</h2><p class="lede wide-only">Lay a pair you like on a table and measure it the same way. Choose the row that comes closest.</p>${btn('Find your size', 'data-act="finder"')}</div>
  <div class="table"><table><thead><tr>${cols.map(c => `<th scope="col" class="c${c}">${heads[c]}</th>`).join('')}</tr></thead><tbody id="measures">${MEASURES.map(r => `<tr data-size="${r[0]}" class="${r[0] === pick.waist ? 'on' : ''}">${cols.map(c => c ? `<td class="c${c}">${q(r[c])}</td>` : `<th scope="row">${r[0]}</th>`).join('')}</tr>`).join('')}</tbody></table></div></section>`}
<section class="pad stack-40"><h2>${kids ? 'More jeans' : 'More in your size'}</h2><div class="grid">${PRODUCTS.filter(x => x !== p && !x.who.includes('kids')).slice(0, 4).map(x => card(x)).join('')}</div></section>
<div class="sticky-buy small-only"><p><strong>${rs(p.price)}</strong><span id="size-now">${pick.waist} / ${q(pick.inseam)}</span></p>${btn('Add to bag', `data-act="add" data-id="${p.id}"`)}</div>`;
};

/* ---------- checkout ---------- */
let payBy = 'online';
const PAY = {
  online: ['Pay online', 'You leave this page to pay, then come straight back.', 0, ['JazzCash', 'EasyPaisa', 'Raast', 'Card']],
  later: ['Pay later with BaadMay', 'Split the total into instalments.', 0],
  cod: ['Cash on delivery', 'Pay the courier when your jeans arrive.', COD_FEE],
};
const thumb = (l, extra = '') => { const p = byId(l.id); return `<div class="line"><a class="thumb" href="#${p.id}">${photo(p.img, '')}</a><div class="line-main"><div class="line-top"><h3><a href="#${p.id}">${p.name}</a>${l.qty > 1 ? ` × ${l.qty}` : ''}</h3><span>${rs(p.price * l.qty)}</span></div><p>Waist ${l.waist}, hemmed to ${q(l.inseam)}</p>${extra}</div></div>` };
const payTotal = () => totals(bag).total + PAY[payBy][2];
const payLabel = () => ({ online: 'Pay ', later: 'Continue with BaadMay, ', cod: 'Place order, ' })[payBy] + rs(payTotal());
const sums = () => { const t = totals(bag), fee = PAY[payBy][2]; return `
  <dl><div><dt>${t.count === 1 ? 'One pair' : t.count === 2 ? 'Two pairs' : t.count + ' pairs'}</dt><dd>${rs(t.full)}</dd></div>${t.saving ? `<div><dt>Two-pair saving</dt><dd class="good">− ${rs(t.saving)}</dd></div>` : ''}<div><dt>Hemming</dt><dd>Free</dd></div><div><dt>Delivery</dt><dd>${fee ? rs(fee) : 'Free'}</dd></div></dl>
  <p class="grand"><span>Total</span><span>${rs(t.total + fee)}</span></p>` };
const input = (id, label, ph, extra = '') => `<div class="field"><label for="${id}">${label}</label><input id="${id}" name="${id}" placeholder="${ph}" ${extra}><p class="err" id="${id}-err" hidden></p></div>`;
const checkout = () => {
  if (!bag.length) return `<section class="empty tall"><h1>Your bag is empty</h1><p>Add a pair and come back to check out.</p>${btn('Shop jeans', 'href="#jeans"')}</section>`;
  const t = totals(bag);
  return `<form class="checkout" data-form="checkout" novalidate>
  <div class="form"><h1>Checkout</h1>
    <fieldset><legend>Contact</legend><div class="two">${input('phone', 'Mobile number on WhatsApp', '03XX XXXXXXX', 'type="tel" inputmode="tel" autocomplete="tel" required')}${input('email', 'Email (optional)', 'name@example.com', 'type="email" autocomplete="email"')}</div><p class="hint">We send one WhatsApp message to confirm the order before it is packed.</p></fieldset>
    <fieldset><legend>Delivery address</legend><div class="two">${input('name', 'Full name', 'Ayesha Khan', 'autocomplete="name" required')}${input('city', 'City', 'Karachi', 'autocomplete="address-level2" required')}${input('street', 'Street address', 'House and street number', 'autocomplete="street-address" required')}${input('area', 'Area or landmark', 'Nearest landmark')}</div></fieldset>
    <fieldset><legend>Payment</legend><div class="pays">${Object.entries(PAY).map(([k, [t, s, fee, tags]]) => `<label class="payopt"><input type="radio" name="pay" value="${k}" ${k === payBy ? 'checked' : ''}><span class="pay-main"><strong>${t}</strong><span>${s}</span>${tags ? `<span class="tags">${tags.map(x => `<i>${x}</i>`).join('')}</span>` : ''}</span><b class="${fee ? '' : 'good'}">${fee ? rs(fee) + ' delivery' : 'Free delivery'}</b></label>`).join('')}</div></fieldset>
  </div>
  <aside><details class="summary" ${matchMedia('(min-width:901px)').matches ? 'open' : ''}><summary><h2><span class="wide-only">Your order</span><span class="small-only">${t.count} ${t.count === 1 ? 'pair' : 'pairs'}, hemming included ${icon('caret-down', 16)}</span></h2><span class="small-only">${rs(t.total)}</span></summary>
    <div class="sum-lines">${bag.map(l => thumb(l)).join('')}</div><div id="sums">${sums()}</div></details>
    <div class="pay-now"><button class="btn primary wide" id="pay-btn">${payLabel()}</button><p class="hint">Preview only: no payment is taken and no order is sent.</p>
    <p class="swap">${icon('exchange', 20)}Swap for another size within 7 days</p></div></aside></form>`;
};

/* ---------- order placed ---------- */
const orderPage = () => {
  if (!order) return `<section class="empty tall"><h1>No order here yet</h1><p>Place an order in the preview to see this page.</p>${btn('Shop jeans', 'href="#jeans"')}</section>`;
  const soon = 'data-soon="WhatsApp opens here in the live store."';
  return `<section class="placed"><div class="status"><span class="tick">${icon('check', 28)}</span><h1>Order placed. Now confirm it on WhatsApp</h1>
    <p class="lede">We have sent a message to your number. Reply to it and we start hemming. You can still change your address or length there.</p>
    <div class="row">${btn('Open WhatsApp', soon)}${btn('Track my order', 'data-soon="Order tracking opens with the live store."', 'secondary')}</div>
    <div class="next"><h2>What happens next</h2><ol>${[['Order placed', 'Done', 1], ['You confirm', 'On WhatsApp', 1], ['Hemmed', 'At our factory'], ['With the courier', 'Tracking link sent'], ['Delivered', '7 days to exchange']].map(([a, b, on]) => `<li class="${on ? 'on' : ''}"><strong>${a}</strong><span>${b}</span></li>`).join('')}</ol></div></div>
  <div class="wa"><h2>${icon('whatsapp', 26)}The message you will get</h2><div class="bubble"><p>Hello ${esc(order.name)}, this is Denimation. Please check your order.</p>${order.lines.map(l => thumb(l)).join('')}<p class="line-top"><strong>Total</strong><strong>${rs(order.total)}</strong></p></div>
    ${['Confirm order', 'Edit address', 'Change hemming length'].map(t => `<button type="button" class="reply" ${soon}>${t}</button>`).join('')}</div></section>`;
};

/* ---------- drawers ---------- */
const drawer = $('#drawer');
const drawerHtml = (title, body, foot = '') => `<div class="dr-head"><h2 id="drawer-title">${title}</h2><button type="button" class="close" data-act="close" aria-label="Close">${icon('x', 20)}</button></div><div class="dr-body">${body}</div>${foot ? `<div class="dr-foot">${foot}</div>` : ''}`;
const openDrawer = (html, cls = '') => { drawer.className = cls; drawer.innerHTML = html; if (!drawer.open) drawer.showModal(); };
const closeDrawer = () => drawer.open && drawer.close();
drawer.addEventListener('click', e => { if (e.target === drawer) closeDrawer() });

const bagDrawer = () => {
  if (!bag.length) return drawerHtml('Your bag', `<div class="empty"><h3>Your bag is empty</h3><p>Choose two pairs and the saving comes off here.</p>${btn('Shop jeans', 'href="#jeans"')}</div>`);
  const t = totals(bag);
  const lines = bag.map((l, i) => thumb(l, `<div class="line-tools"><span class="qty"><button type="button" data-act="less" data-i="${i}" aria-label="One less">${icon('minus', 16)}</button>${l.qty}<button type="button" data-act="more" data-i="${i}" aria-label="One more">${icon('plus', 16)}</button></span><span class="line-links"><button type="button" class="link denim" data-act="edit" data-i="${i}">Edit size</button><button type="button" class="icon-btn" data-act="remove" data-i="${i}" aria-label="Remove ${byId(l.id).name}">${icon('trash', 20)}</button></span></div>`)).join('');
  return drawerHtml('Your bag', lines + (t.saving ? `<p class="saving"><span>${icon('check', 20)}Two-pair saving applied</span><b class="good">− ${rs(t.saving)}</b></p>` : `<p class="saving"><span>Add a second pair to save</span><a class="under denim" href="#jeans">Choose</a></p>`)
    + `<div class="nudge"><strong>Pay online and delivery is free</strong><p>Cash on delivery adds ${rs(COD_FEE)}.</p></div>`,
    `<p class="line-top total"><span>Total before delivery</span><span>${rs(t.total)}</span></p>${btn('Go to checkout', 'href="#checkout"', 'primary wide')}${btn('Keep shopping', 'data-act="close"', 'secondary wide wide-only')}`);
};

/* Size picker: used by the plus button on a card and by Edit size in the bag. */
let sizing = null;
const sizeDrawer = () => { const p = byId(sizing.id); return drawerHtml(sizing.i === undefined ? 'Choose your size' : 'Edit size',
  `<div class="line"><span class="thumb">${photo(p.img, '')}</span><div class="line-main"><div class="line-top"><h3>${p.name}</h3><span>${rs(p.price)}</span></div><p>${p.fabric}${p.fabric.includes('weight') ? ' denim' : ''}</p></div></div>
   <div class="opt"><p><b>Waist</b> ${q(sizing.waist)}</p>${pills('s-waist', p.waists, sizing.waist, p.soldOut)}</div><div class="opt"><p><b>Inseam</b> ${q(sizing.inseam)}, hemmed free</p>${pills('s-inseam', inseamsOf(p), sizing.inseam)}</div>`,
  btn(sizing.i === undefined ? `Add to bag, ${rs(p.price)}` : 'Save size', 'data-act="s-done"', 'primary wide')) };

/* Size finder: nearest row of the measurement table. */
let finder = { waist: 16.5, thigh: 11.75, inseam: 30 };
const LIMIT = { waist: [14, 21, .25], thigh: [9, 15, .25], inseam: [28, 34, 1] };
const finderFor = () => { const p = byId(location.hash.slice(1)); return p && !p.who.includes('kids') ? p : PRODUCTS[0] };
const finderSize = p => {
  const rows = MEASURES.filter(r => p.waists.includes(r[0]) && !p.soldOut.includes(r[0]));
  const gap = r => Math.abs(r[1] - finder.waist) * 2 + Math.abs(r[3] - finder.thigh);
  return rows.reduce((a, b) => gap(b) < gap(a) ? b : a)[0];
};
const finderDrawer = () => { const p = finderFor(), size = finderSize(p);
  const step = (k, t, s) => `<div class="step"><div><h3>${t}</h3><p>${s}</p></div><div class="stepper" role="group" aria-label="${t}"><button type="button" data-act="step" data-k="${k}" data-d="-1" aria-label="Less" ${finder[k] <= LIMIT[k][0] ? 'disabled' : ''}>${icon('minus', 18)}</button><output>${q(finder[k])}</output><button type="button" data-act="step" data-k="${k}" data-d="1" aria-label="More" ${finder[k] >= LIMIT[k][1] ? 'disabled' : ''}>${icon('plus', 18)}</button></div></div>`;
  return drawerHtml('Find your size', `<p class="lede">Measure jeans that already fit you. Lay them flat, button them up and take three numbers.</p>
   ${step('waist', 'Waist, edge to edge', 'Along the top of the waistband')}${step('thigh', 'Thigh', 'Straight across, just below the crotch seam')}${step('inseam', 'Inseam', 'Crotch seam down to the hem')}
   <div class="result" aria-live="polite"><p>Your size in this pair</p><strong>Waist ${size}, hemmed to ${q(finder.inseam)}</strong><p>Closest match in ${p.name}.${p.fabric === 'Heavy weight' ? ' This denim is firm, so go up one size if you like a looser waist.' : ''}</p></div>`,
    btn('Use this size', 'data-act="use-size"', 'primary wide')) };
const infoDrawer = {
  hemming: () => drawerHtml('How hemming works', `<ol class="steps"><li><strong>Pick your inseam</strong><p>Choose a length from 28 to 34 inches when you order.</p></li><li><strong>Confirm on WhatsApp</strong><p>We send your waist and hem length back to you. You can still change them there.</p></li><li><strong>We hem and check</strong><p>Your pair is finished at our factory before it ships.</p></li></ol><p class="note">${icon('exchange', 20)}Hemmed pairs can still be exchanged for another size within 7 days.</p>`, btn('Find your size', 'data-act="finder"', 'primary wide')),
  delivery: () => drawerHtml('Delivery and exchange', `<ol class="steps plain"><li><strong>Pay online</strong><p>Delivery is free.</p></li><li><strong>Cash on delivery</strong><p>Adds ${rs(COD_FEE)}. We confirm every order on WhatsApp first.</p></li><li><strong>7-day size exchange</strong><p>Wrong size? Swap it within a week, hemmed pairs included.</p></li></ol>`),
  menu: () => drawerHtml('Menu', `<nav class="menu-links" aria-label="Menu">${[['All jeans', 'jeans'], ...NAV].map(([t, h]) => `<a href="#${h}">${t}${icon('arrow-right', 20)}</a>`).join('')}</nav>`),
  search: () => drawerHtml('Search', `<form class="search" data-form="search" role="search">${icon('search', 18)}<input id="search-drawer" name="q" type="search" aria-label="Search" placeholder="Search jeans, fits and washes" autofocus></form>`),
};

/* ---------- actions ---------- */
let toastTimer;
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => e.classList.remove('on'), 3600) };
const press = (group, v) => group.querySelectorAll('.pill').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(v)));
const syncMode = () => document.querySelectorAll('[data-act=mode]').forEach(b => b.setAttribute('aria-checked', root.dataset.mode === 'dark'));
const syncSize = () => {
  const set = (s, t) => { const e = $(s); if (e) e.textContent = t };
  set('#waist-now', q(pick.waist)); set('#inseam-now', q(pick.inseam) + ', hemmed free'); set('#size-now', `${pick.waist} / ${q(pick.inseam)}`);
  document.querySelectorAll('#measures tr').forEach(r => r.classList.toggle('on', +r.dataset.size === pick.waist));
};
/* Redraw a drawer without losing keyboard focus. */
const redraw = (html, el) => { const { act, k, d, v, i } = el.dataset; drawer.innerHTML = html;
  const same = [...drawer.querySelectorAll(`[data-act="${act}"]`)].find(b => b.dataset.k === k && b.dataset.d === d && b.dataset.v === v && b.dataset.i === i && !b.disabled);
  (same || $('.close', drawer)).focus() };
const go = h => { if (location.hash === '#' + h) render(); else location.hash = h };

const ACT = {
  mode() {
    const next = root.dataset.mode === 'dark' ? 'light' : 'dark';
    const apply = () => { root.dataset.mode = next; syncMode() };
    try { localStorage.setItem('dn-mode', next) } catch {}
    document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches ? document.startViewTransition(apply) : apply();
  },
  bag: () => openDrawer(bagDrawer()),
  menu: () => openDrawer(infoDrawer.menu(), 'left'),
  search: () => openDrawer(infoDrawer.search()),
  hemming: () => openDrawer(infoDrawer.hemming()),
  delivery: () => openDrawer(infoDrawer.delivery()),
  finder: () => openDrawer(finderDrawer()),
  close: closeDrawer,
  quick(el) { const p = byId(el.dataset.id), kids = p.who.includes('kids');
    sizing = { id: p.id, waist: kids ? 24 : 32, inseam: kids ? 22 : pick.inseam };
    if (!inseamsOf(p).includes(sizing.inseam)) sizing.inseam = 30;
    openDrawer(sizeDrawer()) },
  edit(el) { const i = +el.dataset.i; sizing = { ...bag[i], i }; openDrawer(sizeDrawer()) },
  's-waist'(el) { sizing.waist = +el.dataset.v; redraw(sizeDrawer(), el) },
  's-inseam'(el) { sizing.inseam = +el.dataset.v; redraw(sizeDrawer(), el) },
  's-done'() {
    const { id, waist, inseam, i } = sizing;
    if (i === undefined) addLine(id, waist, inseam);
    else { const qty = bag[i].qty, twin = bag.find((l, j) => j !== i && l.id === id && l.waist === waist && l.inseam === inseam);
      if (twin) { twin.qty += qty; bag.splice(i, 1) } else bag[i] = { id, waist, inseam, qty };
      saveBag(); if (location.hash === '#checkout') render() }
    openDrawer(bagDrawer());
  },
  less(el) { const i = +el.dataset.i; --bag[i].qty || bag.splice(i, 1); saveBag(); redraw(bagDrawer(), el) },
  more(el) { bag[+el.dataset.i].qty++; saveBag(); redraw(bagDrawer(), el) },
  remove(el) { bag.splice(+el.dataset.i, 1); saveBag(); redraw(bagDrawer(), el) },
  waist(el) { pick.waist = +el.dataset.v; press(el.parentElement, pick.waist); syncSize() },
  inseam(el) { pick.inseam = +el.dataset.v; if (INSEAMS.includes(pick.inseam)) store.set('dn-inseam', pick.inseam); press(el.parentElement, pick.inseam); syncSize() },
  add(el) { addLine(el.dataset.id, pick.waist, pick.inseam); openDrawer(bagDrawer()) },
  'add-two'(el) { addLine(el.dataset.id, pick.waist, pick.inseam); go('jeans'); toast('Added. Pick a second pair and the saving comes off in your bag.') },
  'landing-fit'(el) { landingFit = el.dataset.v; press(el.parentElement, landingFit); $('#landing-grid').innerHTML = landingGrid() },
  clear() { filters = { q: '', waist: '', fit: '', fabric: '', wash: '', sort: filters.sort }; render() },
  save(el) { const id = el.dataset.id, on = !saved.includes(id); saved = on ? [...saved, id] : saved.filter(x => x !== id); store.set('dn-saved', saved); el.setAttribute('aria-pressed', on) },
  step(el) { const { k, d } = el.dataset, [lo, hi, by] = LIMIT[k]; finder[k] = Math.min(hi, Math.max(lo, finder[k] + d * by)); redraw(finderDrawer(), el) },
  'use-size'() { const p = finderFor(); pick.waist = finderSize(p); pick.inseam = finder.inseam; store.set('dn-inseam', pick.inseam); closeDrawer(); go(p.id); toast(`Size set: waist ${pick.waist}, hemmed to ${q(pick.inseam)}`) },
};

document.addEventListener('click', e => {
  const soon = e.target.closest('[data-soon]'); if (soon) return toast(soon.dataset.soon);
  const a = e.target.closest('a[href^="#"]');
  if (a) {
    $('#toast').classList.remove('on');
    if (a.id === 'skip') { e.preventDefault(); return $('#main').focus() }
    if (drawer.contains(a)) closeDrawer();
    if (a.dataset.waist || a.dataset.fabric) filters = { ...filters, q: '', waist: a.dataset.waist || '', fabric: a.dataset.fabric || '', fit: '', wash: '' };
    if (a.getAttribute('href') === location.hash) { e.preventDefault(); render() }
    return;
  }
  const el = e.target.closest('[data-act]'); if (el) ACT[el.dataset.act](el);
});
document.addEventListener('change', e => {
  const k = e.target.dataset.filter;
  if (k) { filters[k] = e.target.value; const y = scrollY; render(true); scrollTo(0, y); $('#f-' + k)?.focus() }
  if (e.target.name === 'pay') { payBy = e.target.value; $('#sums').innerHTML = sums(); $('#pay-btn').textContent = payLabel() }
});
const RULES = {
  phone: v => /^(\+?92|0)3\d{9}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Enter a Pakistani mobile number, such as 0300 1234567.',
  email: v => !v || /^\S+@\S+\.\S+$/.test(v) ? '' : 'Check the email address, or leave it empty.',
  name: v => v ? '' : 'Enter the name for the parcel.', city: v => v ? '' : 'Enter the city.', street: v => v ? '' : 'Enter the house and street.',
};
const check = el => { const rule = RULES[el.id]; if (!rule) return true; const m = rule(el.value.trim()), err = $(`#${el.id}-err`); err.textContent = m; err.hidden = !m;
  el.setAttribute('aria-invalid', !!m); m ? el.setAttribute('aria-describedby', err.id) : el.removeAttribute('aria-describedby'); return !m };
document.addEventListener('focusout', e => { if (e.target.closest?.('.checkout') && e.target.value) check(e.target) });
document.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid') === 'true') check(e.target) });
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target;
  if (f.dataset.form === 'search') { filters = { q: f.q.value.trim(), waist: '', fit: '', fabric: '', wash: '', sort: 'Featured' }; closeDrawer(); go('jeans') }
  if (f.dataset.form === 'news') { f.reset(); toast('Preview only: sign-ups are not saved yet.') }
  if (f.dataset.form === 'checkout') {
    const bad = Object.keys(RULES).map(id => $('#' + id)).filter(el => !check(el));
    if (bad.length) return bad[0].focus();
    order = { name: $('#name').value.trim().split(/\s+/)[0], lines: bag, total: payTotal() };
    bag = []; saveBag(); go('order');
  }
});

/* ---------- router ---------- */
const SECTIONS = ['hemming', 'fabric', 'bundle', 'about'];
let page = null;
function render(keep) {
  const h = location.hash.slice(1) || 'home', first = page === null, p = byId(h);
  const next = SECTIONS.includes(h) || !(p || AUD[h] || ['checkout', 'order'].includes(h)) ? 'home' : h;
  const bare = next === 'checkout';
  if (first || bare !== (page === 'checkout')) { $('#header').innerHTML = bare ? checkoutHeader() : header(); $('#footer').innerHTML = bare ? '' : footer(); if (matchMedia('(max-width:900px)').matches) document.querySelectorAll('.foot details').forEach(d => d.open = false) }
  if (!(next === 'home' && page === 'home')) {
    $('#main').innerHTML = p ? product(p) : AUD[next] ? collection(next) : next === 'checkout' ? checkout() : next === 'order' ? orderPage() : landing();
  }
  const changed = page !== next; page = next;
  document.title = next === 'home' ? 'Denimation' : `${p ? p.name : AUD[next] ? (next === 'jeans' ? 'All jeans' : AUD[next]) : next === 'checkout' ? 'Checkout' : 'Order placed'} | Denimation`;
  document.body.classList.toggle('has-sticky', !!p);
  document.querySelectorAll('.bar nav a').forEach(a => a.getAttribute('href') === '#' + next ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  saveBag(); syncMode();
  if (keep === true) return;
  if (SECTIONS.includes(h)) $('#' + h).scrollIntoView(); else scrollTo(0, 0);
  if (!first && changed) $('#main').focus({ preventScroll: true });
}
addEventListener('hashchange', () => { closeDrawer(); render() });
document.addEventListener('scroll', e => { if (e.target.classList?.contains('gallery')) { const i = Math.round(e.target.scrollLeft / e.target.clientWidth); document.querySelectorAll('.dots i').forEach((d, j) => d.classList.toggle('on', i === j)) } }, true);
render();

const intro = $('#intro');
const endIntro = () => intro.remove();
intro.addEventListener('animationend', e => { if (e.target === intro) endIntro() });
addEventListener('pointerdown', () => intro.classList.add('skip-intro'), { once: true });
