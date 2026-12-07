{

const D = window.DTLA, $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => '$' + n.toFixed(2);
const isrc = p => /^(https?:)?\/\//.test(p) ? p : 'img/' + p;
const fromPrice = it => { const g = (it.groups||[]).find(g => g.name === 'Size'); return g ? Math.min(...g.choices.map(c => c.p)) : it.price; };
const priceLabel = it => { const g = (it.groups||[]).find(g => g.name === 'Size'); return g ? money(fromPrice(it)) + '+' : money(it.price); };
const allItems = D.categories.flatMap(c => c.items.map(i => ({...i, cat:c})));
const byId = id => allItems.find(i => i.id === id);

/* ---------- hours / open now ---------- */
const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const h12 = h => (h % 12 || 12) + (h < 12 ? ' AM' : ' PM');
const now = new Date(), today = now.getDay(), hr = now.getHours() + now.getMinutes()/60;
$('#hoursTable').innerHTML = [2,3,4,5,6,0,1].map(d => {
  const h = D.hours[d];
  return `<tr class="${d===today?'today':''}"><td>${DAYS[d]}</td><td>${h ? h12(h[0])+' – '+h12(h[1]) : 'Closed'}</td></tr>`;
}).join('');
const th = D.hours[today], isOpen = th && hr >= th[0] && hr < th[1];
const lunchNow = hr >= 11 && hr < 15;
if ($('#openNow')) {
$('#openNow').classList.toggle('on', !!isOpen);
$('#openNow span').textContent = isOpen ? `Open now · until ${h12(th[1])} today` :
  (() => { for (let i=1;i<8;i++){ const d=(today+i)%7; if (D.hours[d] && !(i===0)) return `Closed now · opens ${i===1?'tomorrow':DAYS[d]} at ${h12(D.hours[d][0])}`; } return 'Closed'; })();
if (th && hr < th[0]) $('#openNow span').textContent = `Opens today at ${h12(th[0])}`;
}

/* ---------- signature grid ---------- */
const sigs = ['tam','bowl-l','viral','cake0','gumbo','bowl-s'].map(byId).filter(Boolean);
const sigImg = { tam:'tamales-hero.jpg', 'bowl-l':'loaded-bowl.jpg', viral:'fried-plate.png', cake0:'banana-pudding-closeup.jpg', gumbo:'gumbo.jpg', 'bowl-s':'southern-bowl.jpg' };
if ($('#sigGrid')) $('#sigGrid').innerHTML = sigs.slice(0,5).map(it => `<figure data-id="${it.id}" tabindex="0" role="button" aria-label="Add ${esc(it.name)}"><img src="img/${sigImg[it.id]}" alt="${esc(it.name)}" loading="lazy"><figcaption><b>${esc(it.name)}</b></figcaption></figure>`).join('');

/* ---------- menu ---------- */
if ($('#tabs')) {
$('#tabs').innerHTML = D.categories.map((c,i) => `<button type="button" data-cat="${c.id}" aria-pressed="${i===0}">${esc(c.short || c.name)}</button>`).join('');
const m0 = n => money(n).replace('.00', '');
const sizeLine = it => { const g = (it.groups||[]).find(g => g.name === 'Size'); return g ? g.choices.map(c => m0(c.p)).join(' / ') : m0(it.price) + (it.plus ? '+' : ''); };
const thumb = it => it.img ? `<img src="${isrc(it.img)}" alt="" loading="lazy">` : `<span class="ph" aria-hidden="true"><img src="img/logo.png" alt="" loading="lazy"></span>`;
const row = (it, c) => `
      <button class="item row${it.soldout ? ' soldout' : ''}" type="button" data-id="${it.id}" ${it.soldout ? 'disabled' : ''} aria-label="${esc(it.name)}, ${sizeLine(it)}. ${it.soldout ? 'Sold out today' : 'Add to order'}">
        ${thumb(it)}
        <span class="t"><span class="l"><b>${esc(it.name)}</b><i class="dots"></i><span class="p">${sizeLine(it)}</span></span>${it.desc ? `<small>${esc(it.desc)}</small>` : ''}${it.soldout ? '<span class="tag out">Sold out today</span>' : it.sig ? '<span class="tag">Fan favorite</span>' : ''}</span>
      </button>`;
const head = c => `<div class="cathead"><h3>${esc(c.name)}</h3>${c.note ? `<p>${esc(c.note)}</p>` : ''}${c.lunch && !lunchNow ? '<span class="tag">+$3 outside 11–3</span>' : ''}</div>`;
const lunchCols = c => { const by = {}; for (const it of c.items) (by[it.price] = by[it.price] || []).push(it);
  return `<div class="lcols">${Object.keys(by).sort((a,b)=>a-b).map(p => `<div class="lcol"><h4>${money(+p)}</h4>${by[p].map(it => `<button class="item${it.soldout ? ' soldout' : ''}" type="button" data-id="${it.id}" ${it.soldout ? 'disabled' : ''}><span>${esc(it.name)}</span><em>${it.soldout ? 'Sold out' : 'Add +'}</em></button>`).join('')}</div>`).join('')}</div>`; };
const feature = c => { const top = c.items[0], g = top.groups.find(g => g.name === 'Size');
  return `<div class="fbox"><img src="${isrc(top.img)}" alt="${esc(top.name)}" loading="lazy"><div>
      <div class="eyebrow">Since 1968 · the only hot tamale shop in Las Vegas</div><h3>${esc(c.name)}</h3><p>${esc(c.note)}</p>
      <div class="bundles">${g.choices.map(ch => `<span><b>${parseInt(ch.n)}</b><small>for</small><em>${money(ch.p).replace('.00','')}</em></span>`).join('')}</div>
      ${top.soldout ? `<span class="tag out big">Sold out today</span>` : `<button class="btn item" type="button" data-id="${top.id}">Choose your tamales</button>`}</div></div>
    <div class="rows">${c.items.slice(1).map(it => row(it, c)).join('')}</div>`; };
$('#cats').innerHTML = D.categories.map(c => `
  <div class="cat${c.box ? ' ' + c.box : ''}${c.compact ? ' compact' : ''}" id="cat-${c.id}">
    ${c.box === 'feature' ? feature(c) : head(c) + (c.cols ? lunchCols(c) : `<div class="rows">${c.items.map(it => row(it, c)).join('')}</div>`)}
  </div>`).join('') + `
  <div class="menuend"><p class="big">The ONLY Hot Tamale Shop in Las Vegas!</p><p>Thank you for your patience &amp; support. All meals are prepared fresh to order.</p><p><b>Need catering?</b> Ask for a custom quote for your next office or family gathering. <a href="index.html#catering">Get a quote</a></p></div>`;

$('#tabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  document.getElementById('cat-' + b.dataset.cat).scrollIntoView({behavior:'smooth', block:'start'});
});
const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) {
  const id = en.target.id.slice(4);
  document.querySelectorAll('#tabs button').forEach(b => { const on = b.dataset.cat === id; b.setAttribute('aria-pressed', on); if (on) b.scrollIntoView({block:'nearest', inline:'center'}); });
}}), { rootMargin:'-40% 0px -55% 0px' });
document.querySelectorAll('.cat').forEach(c => io.observe(c));
}

/* ---------- order bag ---------- */
let bag = []; try { bag = JSON.parse(localStorage.getItem('dtla-bag') || '[]'); } catch(e) {}
const save = () => { try { localStorage.setItem('dtla-bag', JSON.stringify(bag)); } catch(e) {} };
const lunchUp = it => it.lunch && !lunchNow ? ((D.lunch && D.lunch.up != null) ? +D.lunch.up : 3) : 0;

function openSheet(el){ el.classList.add('on'); el.setAttribute('aria-hidden','false'); $('#scrim').classList.add('on'); }
function closeAll(){ for (const el of [$('#bag'), $('#opt'), $('#thanks')]) { el.classList.remove('on'); el.setAttribute('aria-hidden','true'); } $('#scrim').classList.remove('on'); }
$('#scrim').onclick = closeAll;
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });

function openItem(id){
  const it = byId(id); if (!it || it.soldout) return;
  let qty = 1;
  const groups = it.groups || [];
  $('#opt').innerHTML = `
    <div class="sh"><h3 id="optTitle">${esc(it.name)}</h3><button class="x" type="button" data-close aria-label="Close">×</button></div>
    <form class="sb" id="optForm">
      ${it.img ? `<img class="optimg" src="${isrc(it.img)}" alt="">` : ''}
      ${it.desc ? `<p class="muted" style="margin-top:0">${esc(it.desc)}</p>` : ''}
      ${groups.map((g,gi) => `<fieldset data-g="${gi}"><legend>${esc(g.name)} ${g.req ? '<small>required</small>' : '<small>optional</small>'}${g.type==='pick' ? `<small>· pick ${g.count}</small>` : ''}</legend><div class="ch">
        ${g.choices.map((c,ci) => `<label><input type="${g.type==='one' ? 'radio' : 'checkbox'}" name="g${gi}" value="${ci}" ${g.type==='one' && g.name==='Size' && ci===0 ? 'checked' : ''}>${esc(c.n)}${c.p != null && g.name!=='Size' ? ` <span class="muted">+${money(c.p)}</span>` : c.p != null ? ` <span class="muted">${money(c.p)}</span>` : ''}</label>`).join('')}
      </div></fieldset>`).join('')}
      <label>Special instructions<textarea name="note" placeholder="Allergies, extra napkins…" style="min-height:70px"></textarea></label>
      <p class="err" id="optErr" hidden></p>
    </form>
    <div class="sf"><div class="qty"><button type="button" id="qm" aria-label="Less">−</button><output id="qv">1</output><button type="button" id="qp" aria-label="More">+</button>
      <button class="btn" type="button" id="addBtn" style="margin-left:auto;flex:1;justify-content:center">Add · <span id="optTot"></span></button></div></div>`;
  const form = $('#optForm');
  const calc = () => {
    let p = groups.some(g => g.name==='Size') ? 0 : it.price;
    groups.forEach((g,gi) => form.querySelectorAll(`[name=g${gi}]:checked`).forEach(inp => { const c = g.choices[+inp.value]; if (c.p != null) p += c.p; }));
    return p + lunchUp(it);
  };
  const upd = () => { $('#optTot').textContent = money(calc()*qty); $('#qv').textContent = qty; };
  form.addEventListener('change', e => {
    const fs = e.target.closest('fieldset'); if (!fs) return; const g = groups[+fs.dataset.g];
    if (g.type === 'pick') { const ch = fs.querySelectorAll('input:checked'); if (ch.length > g.count) e.target.checked = false; }
    upd();
  });
  $('#qm').onclick = () => { qty = Math.max(1, qty-1); upd(); };
  $('#qp').onclick = () => { qty = Math.min(50, qty+1); upd(); };
  $('#opt [data-close]').onclick = closeAll;
  $('#addBtn').onclick = () => {
    const opts = [], picks = [];
    for (const [gi,g] of groups.entries()) {
      const ch = [...form.querySelectorAll(`[name=g${gi}]:checked`)].map(i => g.choices[+i.value]);
      if (g.req && (g.type==='pick' ? ch.length !== g.count : !ch.length)) { const e = $('#optErr'); e.hidden = false; e.textContent = `Please choose ${g.type==='pick' ? g.count + ' for' : ''} "${g.name}".`; form.querySelector(`[data-g="${gi}"]`).scrollIntoView({block:'center'}); return; }
      if (ch.length) picks.push({ group: g.name, group_key: g.key, choices: ch.map(c => c.n) });
      if (ch.length) opts.push(g.name === 'Size' ? ch[0].n : g.name.replace(/^Choose.*/,'Sides') + ': ' + ch.map(c=>c.n).join(', '));
    }
    if (lunchUp(it)) opts.push('After lunch hours (+$3)');
    bag.push({ id: it.id, name: it.name, opts, picks, note: form.note.value.trim(), qty, each: calc() });
    save(); renderBag(); closeAll(); bump();
  };
  upd(); openSheet($('#opt'));
  setTimeout(() => $('#opt .x').focus(), 50);
}
document.addEventListener('click', e => { const t = e.target.closest('.item, .sig figure'); if (t) openItem(t.dataset.id); });
$('#sigGrid')?.addEventListener('keydown', e => { if ((e.key==='Enter'||e.key===' ') && e.target.dataset.id) { e.preventDefault(); openItem(e.target.dataset.id); } });

const subtotal = () => bag.reduce((a,l) => a + l.each*l.qty, 0);
const TAX = D.tax != null ? +D.tax : 0.08375; // from Base44 Settings (fallback: Clark County rate)
const DELIVERY = { fee: 5, min: 20, radius: '5 miles', ...(D.delivery || {}) }; // from Base44 Settings
let mode = 'pickup';
function bump(){ const n = bag.reduce((a,l)=>a+l.qty,0); $('#bagCount').textContent = n; $('#floatTot').textContent = money(subtotal()); $('#floatBag').classList.toggle('on', n>0 && !$('#bag').classList.contains('on')); }
const slots = () => { const out = []; const h = D.hours[today]; if (!h) return out; const start = Math.max(hr + 0.5, h[0] + 0.5); for (let t = Math.ceil(start*4)/4; t <= h[1]-0.5; t += 0.25) { const H = Math.floor(t), M = Math.round((t-H)*60); out.push(`${(H%12)||12}:${String(M).padStart(2,'0')} ${H<12?'AM':'PM'}`); } return out; };

/* ---------- payment options ----------
   DEMO MODE: nothing is charged. At launch, card / Apple Pay / Google Pay / Cash App Pay / Klarna / Afterpay / Affirm
   run through Joy's Stripe account (Payment Element + a backend that creates the PaymentIntent).
   Zelle can't be processed by a website: the customer sends it from their bank app and the shop confirms it.
   Buy-now-pay-later minimums are placeholders: check the current limits in Stripe before launch. */
const PAY_DEMO = true;
const ZELLE_TO = '(702) 623-6696'; // placeholder: confirm Joy's Zelle phone or email
const PAY = [
  { id:'card',     name:'Card, Apple Pay or Google Pay', sub:'Visa, Mastercard, Amex, Discover', badge:'<span class="pb card">CARD</span>' },
  { id:'cashapp',  name:'Cash App Pay', sub:'Scan or tap to pay in Cash App', badge:'<span class="pb cashapp">$</span>' },
  { id:'klarna',   name:'Klarna', sub:'4 interest-free payments', min:10, split:4, badge:'<span class="pb klarna">Klarna.</span>' },
  { id:'afterpay', name:'Afterpay', sub:'4 interest-free payments', min:1, split:4, badge:'<span class="pb afterpay">afterpay</span>' },
  { id:'affirm',   name:'Affirm', sub:'Monthly payments', min:50, badge:'<span class="pb affirm">affirm</span>' },
  { id:'zelle',    name:'Zelle', sub:'Send from your bank app', badge:'<span class="pb zelle">Zelle</span>' },
  { id:'later',    name:'', sub:'Cash, card or Cash App at the shop', badge:'<span class="pb later">PAY<br>LATER</span>' },
];
let payWith = 'card';
const closedNow = () => D.ordering === false || D.isOpen === false;
const laterName = () => mode === 'delivery' ? 'Pay on delivery' : 'Pay at pickup';
const payName = id => id === 'later' ? laterName() : PAY.find(p => p.id === id).name;

function renderBag(step){
  const el = $('#bag');
  if (step === 'done') return;
  const s = subtotal(), tax = s*TAX;
  const totalNow = () => s + tax + (mode==='delivery' ? DELIVERY.fee : 0);
  const times = slots();
  const payList = () => PAY.map(p => { const off = p.min && totalNow() < p.min;
    return `<label class="pay${off ? ' off' : ''}"><input type="radio" name="pay" value="${p.id}" ${payWith===p.id && !off ? 'checked' : ''} ${off ? 'disabled' : ''}>${p.badge}<span><b>${p.id==='later' ? laterName() : p.name}</b><small>${off ? `Available on orders of ${money(p.min).replace('.00','')} or more` : p.split ? `${p.split} payments of ${money(totalNow()/p.split)}` : p.sub}</small></span></label>`; }).join('');
  if ((PAY.find(p => p.id === payWith)?.min || 0) > totalNow()) payWith = 'card';
  const btnText = () => payWith === 'later' ? (mode==='delivery' ? 'Place order · pay on delivery' : 'Place order · pay at pickup') : payWith === 'zelle' ? 'Place order · pay with Zelle' : `Pay ${money(totalNow())}`;
  el.innerHTML = `
    <div class="sh"><h3>Your order</h3><button class="x" type="button" data-close aria-label="Close">×</button></div>
    <div class="sb">${bag.length ? bag.map((l,i) => `
      <div class="line"><b>${l.qty} × ${esc(l.name)}</b><span class="lp">${money(l.each*l.qty)}</span>
        ${l.opts.length ? `<small>${l.opts.map(esc).join(' · ')}</small>` : ''}${l.note ? `<small>Note: ${esc(l.note)}</small>` : ''}
        <div class="acts"><button class="lnk" data-dec="${i}">−1</button><button class="lnk" data-inc="${i}">+1</button><button class="lnk" data-rm="${i}">Remove</button></div></div>`).join('')
      : '<p class="muted">Your bag is empty. Pick something good from the menu.</p>'}
      ${bag.length && closedNow() ? `<p class="coalert closed"><b>We're not taking online orders right now.</b> ${esc(D.closedReason || '')} Call us at <a href="tel:+17026236696">(702) 623-6696</a>.</p>` : ''}
      ${bag.length ? `<form id="checkout" class="form" style="margin-top:18px" novalidate>
        <div class="mode" role="radiogroup" aria-label="Pickup or delivery">
          <label><input type="radio" name="mode" value="pickup" ${mode==='pickup'?'checked':''}>Pickup</label>
          <label><input type="radio" name="mode" value="delivery" ${mode==='delivery'?'checked':''}>Delivery</label>
        </div>
        <label>Name<input name="name" required autocomplete="name"></label>
        <label>Mobile number<input name="phone" required type="tel" autocomplete="tel" placeholder="(702) 555-1234"></label>
        <label>Email <span class="muted" style="font-size:13px">for your receipt</span><input name="email" required type="email" autocomplete="email" placeholder="you@example.com"></label>
        <label class="smsopt"><input type="checkbox" name="sms" checked><span>Text me order updates at this number. Msg &amp; data rates may apply. Reply STOP to opt out.</span></label>
        <div id="delBox" ${mode==='delivery'?'':'hidden'} style="display:grid;gap:12px">
          <label>Delivery address<input name="addr" autocomplete="street-address" placeholder="Street address"></label>
          <div class="row"><label>Apt / suite<input name="apt" autocomplete="address-line2"></label><label>ZIP<input name="zip" inputmode="numeric" autocomplete="postal-code" maxlength="5"></label></div>
          <label>Delivery notes<input name="dnote" placeholder="Gate code, leave at door…"></label>
          <p class="muted" style="margin:0">We deliver within about ${DELIVERY.radius} of the shop. $${DELIVERY.fee} delivery fee, $${DELIVERY.min} minimum.</p>
        </div>
        <label><span id="timeLbl">${mode==='delivery'?'Delivery time':'Pickup time'}</span><select name="time">${times.length ? '<option>As soon as possible (about 30 min)</option>' + times.map(t=>`<option>${t}</option>`).join('') : '<option>Next open day: we\'ll text you a time</option>'}</select></label>
        <fieldset class="paylist"><legend>How would you like to pay?</legend><div id="payList">${payList()}</div></fieldset>
        ${PAY_DEMO ? '<p class="demo-note">Demo checkout: no money is charged. On the live site payments go through Stripe\'s secure checkout.</p>' : ''}
        <p class="err" id="coErr" hidden></p>
      </form>` : ''}
    </div>
    ${bag.length ? `<div class="sf"><div class="tot"><span>Subtotal</span><span>${money(s)}</span></div><div class="tot muted"><span>Est. tax</span><span>${money(tax)}</span></div><div class="tot muted" id="feeRow" ${mode==='delivery'?'':'hidden'}><span>Delivery fee</span><span>${money(DELIVERY.fee)}</span></div><div class="tot big"><span>Total</span><span id="dueAmt">${money(totalNow())}</span></div>
      <p class="coalert" id="coMsg" role="alert" hidden></p>
      <button class="btn" type="button" id="placeBtn" style="justify-content:center" ${closedNow() ? 'disabled' : ''}>${closedNow() ? 'Online ordering is closed' : btnText()}</button></div>` : ''}`;
  el.querySelector('[data-close]').onclick = closeAll;
  el.querySelectorAll('[data-rm],[data-inc],[data-dec]').forEach(b => b.onclick = () => {
    const i = +(b.dataset.rm ?? b.dataset.inc ?? b.dataset.dec);
    if (b.dataset.rm != null) bag.splice(i,1); else if (b.dataset.inc != null) bag[i].qty++; else { bag[i].qty--; if (!bag[i].qty) bag.splice(i,1); }
    save(); renderBag(); bump();
  });
  const wirePay = () => el.querySelectorAll('input[name=pay]').forEach(r => r.onchange = () => { payWith = r.value; el.querySelector('#placeBtn').textContent = btnText(); el.querySelector('#coErr').hidden = true; });
  wirePay();
  el.querySelectorAll('input[name=mode]').forEach(r => r.onchange = () => {
    mode = r.value; const d = mode === 'delivery';
    el.querySelector('#delBox').hidden = !d; el.querySelector('#feeRow').hidden = !d;
    el.querySelector('#timeLbl').textContent = d ? 'Delivery time' : 'Pickup time';
    el.querySelector('#dueAmt').textContent = money(totalNow());
    if ((PAY.find(p => p.id === payWith)?.min || 0) > totalNow()) payWith = 'card';
    el.querySelector('#payList').innerHTML = payList(); wirePay();
    el.querySelector('#placeBtn').textContent = btnText();
    el.querySelector('#coErr').hidden = true;
  });
  const pb = el.querySelector('#placeBtn');
  if (pb) pb.onclick = () => {
    const f = el.querySelector('#checkout'), err = el.querySelector('#coErr');
    const msg = el.querySelector('#coMsg');
    const bad = (t, inp) => { err.hidden = false; err.textContent = t; msg.hidden = false; msg.textContent = t; if (inp) inp.focus({preventScroll:false}); };
    msg.hidden = true;
    const phone = f.phone.value.replace(/\D/g,'');
    if (D.ordering === false) return bad(D.closedReason || 'Online ordering is paused right now. Please call us at (702) 623-6696.');
    if (!f.name.value.trim()) return bad('Please add your name.', f.name);
    if (phone.length < 10) return bad('Please add a 10-digit mobile number so we can text you.', f.phone);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) return bad('Please add your email so we can send your receipt.', f.email);
    if (mode === 'delivery') {
      if (s < DELIVERY.min) return bad(`Delivery orders need a $${DELIVERY.min} minimum. Add a little more, or switch to pickup.`);
      if (!f.addr.value.trim()) return bad('Please add your delivery address.', f.addr);
      if (!/^\d{5}$/.test(f.zip.value.trim())) return bad('Please add a 5-digit ZIP code.', f.zip);
    }
    const order = {
      num: 100 + Math.floor(Math.random()*900), name: f.name.value.trim(), phone: f.phone.value.trim(), email: f.email.value.trim(),
      mode, when: f.time.value, where: mode === 'delivery' ? `${f.addr.value.trim()}${f.apt.value.trim() ? ', ' + f.apt.value.trim() : ''}, ${f.zip.value.trim()}` : '',
      dnote: mode === 'delivery' ? f.dnote.value.trim() : '', sms: f.sms.checked, lines: bag.map(l => ({...l})), sub: s, tax, fee: mode==='delivery' ? DELIVERY.fee : 0, total: totalNow(), pay: payWith,
    };
    const go = () => payWith === 'later' ? finishOrder(order, 'due') : payStep(order);
    pb.disabled = true; const label = pb.textContent; pb.textContent = 'Sending your order…';
    placeRemote(order).then(res => {
      if (res.error) { pb.disabled = false; pb.textContent = label; return bad(res.error); }
      go();
    });
  };
}

/* ---------- send the order to the Base44 back office ----------
   Base44 re-checks the menu, hours and prices and returns the real order number and totals.
   If Base44 can't be reached, the demo keeps going (email receipt only) so a customer is never stuck. */
const PAY_IDS = { later: 'pay_later' };
async function placeRemote(o){
  if (!window.B44_API) return {};
  const payload = {
    customer_name: o.name, phone: o.phone, email: o.email, sms_opt_in: !!o.sms,
    type: o.mode, requested_time: o.when,
    address: o.mode === 'delivery' ? $('#checkout').addr.value.trim() : '', apt: o.mode === 'delivery' ? $('#checkout').apt.value.trim() : '',
    zip: o.mode === 'delivery' ? $('#checkout').zip.value.trim() : '', delivery_notes: o.dnote,
    payment_method: PAY_IDS[o.pay] || o.pay, demo: PAY_DEMO,
    items: o.lines.map(l => ({ item_key: l.id, name: l.name, qty: l.qty, options: (l.picks || []).flatMap(p => p.choices.map(name => ({ group_key: p.group_key, group: p.group, name }))), option_labels: l.opts, note: l.note, unit_price: l.each })),
    client_totals: { subtotal: o.sub, tax: o.tax, delivery_fee: o.fee, total: o.total },
  };
  try {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
    const r = await fetch(B44_API + '/api/public/order', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctl.signal });
    clearTimeout(t);
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      if (r.status >= 500) { console.warn('Order service error, continuing in demo mode', r.status, j); return {}; }
      return { error: j.error || "Sorry, we couldn't place that order. Please call us at (702) 623-6696." };
    }
    const ord = j.order || j;
    const num = ord.order_number ?? ord.orderNumber ?? ord.number;
    if (num != null) o.num = num;
    for (const [k, f] of [['sub','subtotal'],['tax','tax'],['fee','delivery_fee'],['total','total']]) if (typeof ord[f] === 'number') o[k] = ord[f];
    o.remote = true;
    return { ok: true };
  } catch (e) { console.warn('Order service unreachable, continuing in demo mode', e); return {}; }
}

/* the payment screen (demo stand-in for Stripe / Zelle) */
function payStep(o){
  const el = $('#bag'), p = PAY.find(x => x.id === o.pay), amt = money(o.total);
  const body = {
    card: `<p>On the live site, Stripe's secure card form opens right here, with Apple Pay and Google Pay buttons on phones that support them.</p><div class="paybox"><b>${amt}</b><span>Card · Apple Pay · Google Pay</span></div>`,
    cashapp: `<p>On a computer, the customer scans a code with Cash App. On a phone, Cash App opens to approve the payment.</p><div class="paybox qr" aria-hidden="true"><span class="pb cashapp big">$</span><b>${amt}</b><span>Scan with Cash App</span></div>`,
    klarna: `<p>The customer is sent to Klarna to approve the plan, then comes right back here.</p><div class="paybox"><span class="pb klarna">Klarna.</span><b>4 × ${money(o.total/4)}</b><span>Interest-free, every 2 weeks</span></div>`,
    afterpay: `<p>The customer is sent to Afterpay to approve the plan, then comes right back here.</p><div class="paybox"><span class="pb afterpay">afterpay</span><b>4 × ${money(o.total/4)}</b><span>Interest-free, every 2 weeks</span></div>`,
    affirm: `<p>The customer is sent to Affirm to choose a monthly plan, then comes right back here.</p><div class="paybox"><span class="pb affirm">affirm</span><b>${amt}</b><span>Monthly payments, subject to approval</span></div>`,
    zelle: `<p>Send the total with Zelle from your bank app:</p><div class="paybox"><span class="pb zelle">Zelle</span><b>${amt}</b><span>Send to <b>${ZELLE_TO}</b><br>Downtown Louisiana Tamale Shop</span><span>Put <b>Order #${o.num}</b> in the memo</span></div><p class="muted">We start cooking as soon as your Zelle payment arrives.</p>`,
  }[o.pay];
  el.innerHTML = `<div class="sh"><h3>${o.pay === 'zelle' ? 'Pay with Zelle' : 'Payment'}</h3><button class="x" type="button" data-back aria-label="Back to your order">←</button></div>
    <div class="sb paystep">${PAY_DEMO ? '<p class="demo-note">Demo: no money is charged.</p>' : ''}${body}</div>
    <div class="sf"><div class="tot big"><span>${o.pay === 'zelle' ? 'Amount to send' : 'Total'}</span><span>${amt}</span></div>
      <button class="btn" type="button" id="payGo" style="justify-content:center">${o.pay === 'zelle' ? "I've sent it · place order" : PAY_DEMO ? 'Simulate successful payment' : 'Pay ' + amt}</button>
      <button class="btn ghost" type="button" data-back style="justify-content:center">Back</button></div>`;
  el.querySelectorAll('[data-back]').forEach(b => b.onclick = () => renderBag());
  $('#payGo').onclick = () => { $('#payGo').disabled = true; $('#payGo').textContent = 'Processing…';
    setTimeout(() => finishOrder(o, o.pay === 'zelle' ? 'zelle' : 'paid'), o.pay === 'zelle' ? 200 : 1200); };
}

/* order texts (SMS). DEMO: shown as a preview only. At launch the backend sends these through Twilio (A2P 10DLC registered). */
function smsTexts(o, kind){
  const first = o.name.split(' ')[0], amt = money(o.total), N = '#' + o.num;
  const when = /^As soon/.test(o.when) ? 'in about 30 min' : /^Next open/.test(o.when) ? "on our next open day (we'll text you a time)" : 'at ' + o.when;
  const where = o.mode === 'delivery' ? `Delivery to ${o.where} ${when}.` : `Pickup ${when} at 2256 Losee Rd, Ste E.`;
  const first1 = kind === 'paid' ? `Thanks ${first}! Order ${N} is paid (${amt}) and we're cooking. ${where}`
    : kind === 'zelle' ? `Thanks ${first}! Order ${N} is in. Please Zelle ${amt} to ${ZELLE_TO} with "Order ${N}" in the memo. We start cooking as soon as it arrives.`
    : `Thanks ${first}! Order ${N} is in and we're cooking. ${where} Pay ${amt} ${o.mode === 'delivery' ? 'to the driver' : 'at the counter'}.`;
  return [
    'DL Tamale Shop: ' + first1 + ' Reply STOP to opt out.',
    o.mode === 'delivery' ? `DL Tamale Shop: Order ${N} is on the way! 🚗` : `DL Tamale Shop: Order ${N} is ready for pickup! 🎉 See you soon.`,
  ];
}

/* receipt text, shared by the confirmation email and the customer's copy */
function receiptText(o, status){
  const L = [];
  L.push(`Downtown Louisiana Tamale Shop · Order #${o.num}`, '');
  for (const l of o.lines) { L.push(`${l.qty} x ${l.name}  ${money(l.each*l.qty)}`); if (l.opts.length) L.push('   ' + l.opts.join(' · ')); if (l.note) L.push('   Note: ' + l.note); }
  L.push('', `Subtotal  ${money(o.sub)}`, `Est. tax  ${money(o.tax)}`); if (o.fee) L.push(`Delivery fee  ${money(o.fee)}`);
  L.push(`Total  ${money(o.total)}`, `Payment: ${payName(o.pay)} · ${status}`, '');
  L.push(o.mode === 'delivery' ? `Delivery to ${o.where}, ${o.when}` : `Pickup at 2256 Losee Rd, Suite E, North Las Vegas · ${o.when}`);
  L.push('', 'Questions? Call (702) 623-6696.');
  return L.join('\n');
}

async function sendOrderEmail(o, status){
  if (typeof FORM_EMAIL === 'undefined') return 'skip';
  const items = o.lines.map(l => `${l.qty} x ${l.name} (${money(l.each*l.qty)})${l.opts.length ? ' [' + l.opts.join(' · ') + ']' : ''}${l.note ? ' Note: ' + l.note : ''}`).join('\n');
  const r = await fetch('https://formsubmit.co/ajax/' + encodeURIComponent(FORM_EMAIL), {
    method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      _subject: `New ${o.mode} order #${o.num} · ${money(o.total)} · ${payName(o.pay)}${PAY_DEMO ? ' (DEMO)' : ''}`,
      _template: 'table', _captcha: 'false', _replyto: o.email,
      _autoresponse: `Thanks for your order, ${o.name.split(' ')[0]}! Here is your receipt.\n\n${receiptText(o, status)}${PAY_DEMO ? '\n\n(Demo order: no money was charged.)' : ''}`,
      email: o.email,
      'Order #': o.num, Status: status, Payment: payName(o.pay), Total: money(o.total),
      Customer: o.name, Phone: o.phone, Email: o.email, 'Text updates': o.sms ? 'Yes' : 'No',
      Type: o.mode === 'delivery' ? 'Delivery' : 'Pickup', Time: o.when,
      Address: o.where || '-', 'Delivery notes': o.dnote || '-',
      Items: items, Subtotal: money(o.sub), Tax: money(o.tax), 'Delivery fee': o.fee ? money(o.fee) : '-',
    })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.success === false || j.success === 'false') throw new Error(j.message || r.status);
  return 'sent';
}

function finishOrder(o, kind){
  closeAll(); renderBag();
  const el = $('#thanks');
  const status = kind === 'paid' ? `Paid${PAY_DEMO ? ' (demo)' : ''}` : kind === 'zelle' ? 'Waiting for Zelle payment' : (o.mode === 'delivery' ? 'Due on delivery' : 'Due at pickup');
  bag = []; save(); bump();
  const first = esc(o.name.split(' ')[0]);
  el.innerHTML = `<div class="sh"><span></span><button class="x" type="button" data-close aria-label="Close">×</button></div>
    <div class="sb confirm"><div class="tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
    <h3 id="thanksTitle" class="thx">Thank you for your order!</h3>
    <p class="muted" style="margin:0">${kind === 'paid' ? 'Your payment went through.' : 'Your order is in.'} Your order number is</p><div class="num">#${o.num}</div>
    <p>${o.where ? `Delivering to: <b>${esc(o.where)}</b><br>Delivery: <b>${esc(o.when)}</b>` : `Pickup: <b>${esc(o.when)}</b>`}<br>${kind === 'paid' ? `Paid with ${esc(payName(o.pay))}: <b>${money(o.total)}</b>` : kind === 'zelle' ? `Zelle to ${ZELLE_TO}: <b>${money(o.total)}</b><br><span class="muted">Memo: Order #${o.num}. We start cooking once it arrives.</span>` : `${o.mode === 'delivery' ? 'Pay the driver' : 'Pay at the counter'}: <b>${money(o.total)}</b>`}</p>
    <div class="steps"><div class="done"><i></i>Received</div><div><i></i>Cooking</div>${o.where ? '<div><i></i>On the way</div><div><i></i>Delivered</div>' : '<div><i></i>Ready</div><div><i></i>Picked up</div>'}</div>
    <div class="receipt"><b>Receipt</b>${o.lines.map(l => `<div><span>${l.qty} × ${esc(l.name)}</span><span>${money(l.each*l.qty)}</span></div>`).join('')}
      <div class="rt"><span>Subtotal</span><span>${money(o.sub)}</span></div><div><span>Est. tax</span><span>${money(o.tax)}</span></div>${o.fee ? `<div><span>Delivery fee</span><span>${money(o.fee)}</span></div>` : ''}
      <div class="rt"><span><b>Total</b></span><span><b>${money(o.total)}</b></span></div><div><span>${esc(payName(o.pay))}</span><span>${esc(status)}</span></div></div>
    ${o.sms ? (() => { const t = smsTexts(o, kind); return `<div class="sms" aria-label="Text message preview"><div class="smshead"><span>Text message${PAY_DEMO ? ' preview' : ''}</span><small>to ${esc(o.phone)}</small></div><div class="bub">${esc(t[0])}</div><div class="bub later"><small>Later, when the order is ${o.mode === 'delivery' ? 'out for delivery' : 'ready'}:</small>${esc(t[1])}</div>${PAY_DEMO ? '<p class="smsnote">Demo: texts are shown here, not sent.</p>' : ''}</div>`; })() : ''}
    <p class="muted" id="mailNote">Sending your receipt to ${esc(o.email)}…</p>
    <p class="muted">We'll text you ${o.where ? 'when the driver is on the way' : 'when it\'s ready'}.</p></div>
    <div class="sf"><button class="btn" type="button" data-close style="justify-content:center">Done</button></div>`;
  el.querySelectorAll('[data-close]').forEach(b => b.onclick = closeAll);
  openSheet(el); el.scrollTop = 0; const sb = el.querySelector('.sb'); if (sb) sb.scrollTop = 0;
  setTimeout(() => el.querySelector('.sf .btn').focus(), 60);
  sendOrderEmail(o, status).then(r => { const n = $('#mailNote'); if (n) n.textContent = r === 'skip' ? 'Demo: email receipts are sent from the live site.' : `Receipt sent to ${o.email}. Check your inbox (and spam folder).`; })
    .catch(e => { console.warn('Order email failed:', e); const n = $('#mailNote'); if (n) n.textContent = "We couldn't email your receipt, but your order number is above. Call (702) 623-6696 with any questions."; });
}
$('#bagOpen').onclick = () => { renderBag(); openSheet($('#bag')); bump(); };
$('#floatBag').onclick = () => { renderBag(); openSheet($('#bag')); $('#floatBag').classList.remove('on'); };
renderBag(); bump();


/* ---------- current page in the nav ---------- */
const PAGE = document.body.dataset.page;
document.querySelectorAll('.nav ul a').forEach(a => { if (a.dataset.v === PAGE) a.setAttribute('aria-current', 'page'); });

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- cinematic opening: scrolling plays the film ---------- */
const FILM = { total: 169, desktop: 'frames/d/f_{n}.webp', mobile: 'frames/m/f_{n}.webp' };
const cine = $('.cine');
if (cine) {
  const canvas = cine.querySelector('.cine-canvas'), ctx = canvas.getContext('2d');
  const phoneMQ = matchMedia('(max-width: 760px) and (orientation: portrait)');
  const smallMQ = matchMedia('(max-width: 960px)');
  let phone = phoneMQ.matches;
  const N = FILM.total, sets = { m: new Array(N), d: new Array(N) };
  // phones (either way up) use the lighter 1280px frames; bigger screens the 1920px ones
  let key = smallMQ.matches ? 'm' : 'd', frames = sets[key], pattern = key === 'm' ? FILM.mobile : FILM.desktop;
  const moments = [...cine.querySelectorAll('.moment')];
  let target = 0, shown = 0, drawn = -1;
  const nav = $('.nav');
  const navGap = () => nav ? Math.max(0, nav.getBoundingClientRect().bottom - canvas.getBoundingClientRect().top) : 0;
  let lastGap = -1;

  const load = i => {
    if (frames[i]) return frames[i];
    const img = new Image(); img.decoding = 'async';
    img.src = pattern.replace('{n}', String(i + 1).padStart(3, '0'));
    img.onload = () => { if (Math.round(shown) === i || drawn === -1) draw(i, true); };
    return (frames[i] = img);
  };
  const okIn = (arr, i) => arr[i] && arr[i].complete && arr[i].naturalWidth;
  const ready = i => okIn(frames, i) || okIn(sets[key === 'm' ? 'd' : 'm'], i);
  const pick = i => okIn(frames, i) ? frames[i] : sets[key === 'm' ? 'd' : 'm'][i];
  const nearest = i => { for (let d = 0; d < N; d++) { if (ready(i - d)) return i - d; if (ready(i + d)) return i + d; } return -1; };

  function draw(i, force) {
    const j = nearest(i); if (j < 0 || (j === drawn && !force)) return;
    const img = pick(j), cw = canvas.width, ch = canvas.height, iw = img.naturalWidth, ih = img.naturalHeight;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cw, ch);
    if (phone) {
      // Phone: the film fills the top of the screen, text sits on black below it.
      // Focus drifts right as the spread (which sits right of centre) lands.
      const top = navGap() * (cw / canvas.clientWidth);
      const h = Math.min(ch * 0.56, (ch - top) * 0.62), s = h / ih, w = iw * s, fx = 0.5 + 0.12 * (j / (N - 1));
      ctx.drawImage(img, Math.min(0, Math.max(cw - w, cw / 2 - w * fx)), top, w, h);
    } else {
      const s = Math.max(cw / iw, ch / ih), w = iw * s, h = ih * s;
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    }
    drawn = j;
  }
  const queueAll = () => { const q = []; for (const step of [8, 4, 2, 1]) for (let i = 0; i < N; i += step) if (!q.includes(i)) q.push(i);
    let k = 0; const batch = () => { for (let n = 0; n < 6 && k < q.length; n++) load(q[k++]); if (k < q.length) setTimeout(batch, 40); }; batch(); };
  const fit = () => {
    phone = phoneMQ.matches;
    const want = smallMQ.matches ? 'm' : 'd';
    if (want !== key) { key = want; frames = sets[key]; pattern = key === 'm' ? FILM.mobile : FILM.desktop; load(Math.round(shown)); if (!reduce) queueAll(); }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr); canvas.height = Math.round(canvas.clientHeight * dpr);
    drawn = -1; draw(Math.round(shown), true);
  };
  const progress = () => { const r = cine.getBoundingClientRect(), run = cine.offsetHeight - innerHeight; return Math.min(1, Math.max(0, -r.top / (run || 1))); };
  const showMoments = p => {
    for (const m of moments) { const a = +m.dataset.from, b = +m.dataset.to; m.classList.toggle('on', p >= a && (p < b || b >= 1)); }
    cine.classList.toggle('moved', p > 0.02);
    document.body.classList.toggle('in-cine', cine.getBoundingClientRect().bottom > innerHeight * 0.5);
  };

  if (reduce) {
    // No scrubbing: show the finished spread with the closing message.
    cine.classList.add('still'); shown = N - 1; load(N - 1);
    moments.forEach(m => m.classList.toggle('on', m.classList.contains('m3')));
    addEventListener('resize', fit); fit();
  } else {
    load(0); queueAll();
    const tick = () => {
      target = progress() * (N - 1);
      shown += (target - shown) * 0.2; if (Math.abs(target - shown) < 0.05) shown = target;
      const g = phone ? Math.round(navGap()) : 0;
      draw(Math.round(shown), g !== lastGap); lastGap = g; showMoments(shown / (N - 1));
      requestAnimationFrame(tick);
    };
    addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 250)); fit(); requestAnimationFrame(tick);
  }
}

/* ---------- reveal sections as they scroll in ---------- */
if (!reduce && 'IntersectionObserver' in window) {
  const els = document.querySelectorAll('main .band .wrap > *, .press .in > *, #visit .visit > *, .sig figure, .quotes figure, .vids .vid');
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  els.forEach(el => {
    if (el.closest('#menu') && !el.matches('.menuhead')) return; // keep the menu instant for ordering
    const sib = [...el.parentElement.children].filter(c => c.matches(el.tagName));
    el.style.setProperty('--i', Math.max(0, sib.indexOf(el)) % 5);
    el.classList.add('rv'); seen.observe(el);
  });
  // the fan-favorite cards are added by script before this runs, so they're included above
}

/* ---------- announcement banner from Base44 Settings ---------- */
if (window.DTLA && DTLA.banner) { const b = document.createElement('div'); b.className = 'annbar'; b.setAttribute('role', 'status'); b.textContent = DTLA.banner; document.body.prepend(b); }

/* ---------- forms -> Base44 back office (FormSubmit email kept as a backup) ---------- */
async function toBase44(path, data){
  if (!window.B44_API) return 'skip';
  try {
    const r = await fetch(B44_API + '/api/public/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    if (r.ok) return 'ok';
    const j = await r.json().catch(() => ({}));
    if (r.status < 500 && j.error) return { error: j.error };
  } catch (e) { console.warn('Base44 ' + path + ' unreachable', e); }
  return 'skip';
}

/* ---------- catering form -> email (FormSubmit) ---------- */
const FORM_EMAIL = 'triusmarketing2022@gmail.com'; // TESTING ONLY: switch to Joy's address before launch
const cf = $('#catForm');
if (cf) cf.addEventListener('submit', async e => {
  e.preventDefault();
  const ok = $('#catOk'), btn = cf.querySelector('button[type=submit]');
  const say = (t, bad) => { ok.hidden = false; ok.textContent = t; ok.style.cssText = bad ? 'background:#2a1208;border-color:#7a3a1a;color:#ffd2bd' : ''; };
  if (cf._honey.value) return;
  if (cf.name.value.trim().length < 2) { say('Please add your name.', 1); cf.name.focus(); return; }
  if (cf.phone.value.replace(/\D/g, '').length < 10) { say('Please add a 10-digit phone number so we can call you back.', 1); cf.phone.focus(); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cf.email.value.trim())) { say('Please add a valid email so we can send your quote.', 1); cf.email.focus(); return; }
  const data = Object.fromEntries(new FormData(cf)); delete data._honey; data.email = data.email.trim();
  btn.disabled = true; say('Sending…');
  const live = await toBase44('catering', { name: data.name, phone: data.phone, email: data.email, event_date: data.date || '', guests: data.guests || '', details: data.msg || '' });
  if (live === 'ok') { cf.reset(); say("Thanks! We got your request and we'll call you with a quote."); btn.disabled = false; return; }
  if (live.error) { say(live.error, 1); btn.disabled = false; return; }
  try {
    const r = await fetch('https://formsubmit.co/ajax/' + encodeURIComponent(FORM_EMAIL), {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ _subject: 'Catering request from the website', _template: 'table', _captcha: 'false', _replyto: data.email,
        Name: data.name, Phone: data.phone, Email: data.email, 'Event date': data.date || '-', Guests: data.guests || '-', Details: data.msg || '-' })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.success === false || j.success === 'false') throw new Error(j.message || r.status);
    cf.reset(); say("Thanks! We got your request and we'll call you with a quote.");
  } catch (err) {
    console.warn('Catering form failed:', err);
    say("Sorry, that didn't go through. Please call us at (702) 623-6696.", 1);
  } finally { btn.disabled = false; }
});

/* ---------- contact form -> email (FormSubmit) ---------- */
const ctf = $('#contactForm');
if (ctf) ctf.addEventListener('submit', async e => {
  e.preventDefault();
  const ok = $('#contactOk'), btn = ctf.querySelector('button[type=submit]');
  const say = (t, bad) => { ok.hidden = false; ok.textContent = t; ok.style.cssText = bad ? 'background:#2a1208;border-color:#7a3a1a;color:#ffd2bd' : ''; };
  if (ctf._honey.value) return;
  if (ctf.name.value.trim().length < 2) { say('Please add your name.', 1); ctf.name.focus(); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ctf.email.value.trim())) { say('Please add a valid email so we can reply.', 1); ctf.email.focus(); return; }
  if (ctf.msg.value.trim().length < 2) { say('Please write a short message.', 1); ctf.msg.focus(); return; }
  btn.disabled = true; say('Sending…');
  const live = await toBase44('contact', { name: ctf.name.value.trim(), phone: ctf.phone.value.trim(), email: ctf.email.value.trim(), message: ctf.msg.value.trim() });
  if (live === 'ok') { ctf.reset(); say("Thanks! Your message was sent. We'll get back to you soon."); btn.disabled = false; return; }
  if (live.error) { say(live.error, 1); btn.disabled = false; return; }
  try {
    const r = await fetch('https://formsubmit.co/ajax/' + encodeURIComponent(FORM_EMAIL), {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ _subject: 'New message from the website', _template: 'table', _captcha: 'false', _replyto: ctf.email.value.trim(),
        Name: ctf.name.value.trim(), Phone: ctf.phone.value.trim() || '-', Email: ctf.email.value.trim(), Message: ctf.msg.value.trim() })
    });
    const res = await r.json().catch(() => ({}));
    if (!r.ok || res.success === false || res.success === 'false') throw new Error(res.message || r.status);
    ctf.reset(); say("Thanks! Your message was sent. We'll get back to you soon.");
  } catch (err) {
    console.warn('Contact form failed:', err);
    say("Sorry, that didn't go through. Please call us at (702) 623-6696.", 1);
  } finally { btn.disabled = false; }
});

/* ---------- visitor counter (Abacus, free counting service) ---------- */
// Counts each browser once per day. Local previews use a separate test counter.
(async () => {
  const box = $('#visits'); if (!box) return;
  const local = /^(localhost|127.|192.168.|10.)/.test(location.hostname);
  const key = 'dltamaleshop-site/' + (local ? 'preview-visits' : 'visits');
  const today = new Date().toISOString().slice(0, 10);
  let counted = null; try { counted = localStorage.getItem('dtla-visit'); } catch (e) {}
  const action = counted === today ? 'get' : 'hit';
  try {
    const r = await fetch('https://abacus.jasoncameron.dev/' + action + '/' + key);
    if (!r.ok) return;
    const { value } = await r.json();
    if (typeof value !== 'number' || value < 0) return;
    if (action === 'hit') { try { localStorage.setItem('dtla-visit', today); } catch (e) {} }
    $('#visitCount').textContent = value.toLocaleString('en-US');
    $('#visitWord').textContent = value === 1 ? 'visitor' : 'visitors';
    box.hidden = false;
  } catch (e) { /* counter is optional: stay hidden */ }
})();

/* ---------- menu deep links (menu.html#cat-bowls) ---------- */
if (/^#cat-/.test(location.hash)) setTimeout(() => { const t = document.querySelector(location.hash); if (t) t.scrollIntoView({ block: 'start' }); }, 60);

/* ---------- Visit Us: parallax background ---------- */
(() => {
  const sec = document.querySelector(".visitbg");
  if (!sec || reduce) return;
  const update = () => {
    const r = sec.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const max = r.height * 0.33;
    const py = Math.max(-max, Math.min(max, (r.top + r.height / 2 - innerHeight / 2) * -0.4));
    sec.style.setProperty("--py", py.toFixed(1) + "px");
  };
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  update();
})();

}
