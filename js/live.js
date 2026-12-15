/* Loads the live menu, prices and settings from the Base44 back office (Tamale Boss HQ),
   converts it to the shape the site uses (window.DTLA), then starts the site.
   If Base44 is slow or down, the built-in menu (js/menu-data.js) is used instead. */
(function () {
  var API = 'https://dlt-shop-back-office.base44.app';
  var V = document.currentScript.dataset.v || '';
  var KEY = 'dtla-live-menu', FRESH = 60 * 1000, TIMEOUT = 4000;
  window.B44_API = API;
  var started = false;

  function add(src, done) { var s = document.createElement('script'); s.src = src + '?v=' + V; if (done) s.onload = done; document.body.appendChild(s); }
  function boot() { if (started) return; started = true; add('js/app.js'); }
  function fallback() { if (started) return; window.DTLA_SOURCE = 'built-in'; add('js/menu-data.js', boot); }

  function hours(h) {
    var days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'], out = {};
    days.forEach(function (d, i) {
      var m = /^(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})$/.exec(String((h || {})[d] || '').trim());
      out[i] = m ? [+m[1] + m[2] / 60, +m[3] + m[4] / 60] : null;
    });
    return out;
  }
  function adapt(m) {
    var s = m.settings || {};
    var cats = (m.categories || []).filter(function (c) { return c.visible !== false; })
      .sort(function (a, b) { return (a.sort_order || 0) - (b.sort_order || 0); })
      .map(function (c) {
        var items = (c.items || []).filter(function (i) { return i.visible !== false; })
          .sort(function (a, b) { return (a.sort_order || 0) - (b.sort_order || 0); })
          .map(function (i) {
            var img = String(i.image || '').trim();
            return {
              id: i.key, name: i.name, desc: i.description || undefined, price: +i.price || 0,
              img: img ? img.replace(/^img\//, '') : undefined,
              sig: !!i.fan_favorite, nosub: !!i.no_substitutions, lunch: !!i.lunch_special, plus: !!i.price_is_starting,
              soldout: !!i.sold_out,
              groups: (i.option_groups || []).map(function (g) {
                return { key: g.key, name: g.name, type: g.type, count: g.pick_count || undefined, req: !!g.required,
                  choices: (g.choices || []).map(function (ch) { return ch.price == null ? { n: ch.name } : { n: ch.name, p: +ch.price }; }) };
              })
            };
          });
        var allLunch = items.length && items.every(function (i) { return i.lunch; });
        return { id: c.key, name: c.name, short: c.short_name || undefined, note: c.note || undefined,
          box: c.style === 'feature' || c.style === 'gold' ? c.style : (allLunch ? 'gold' : undefined),
          compact: c.style === 'compact', cols: c.style === 'columns' || allLunch, lunch: allLunch, items: items };
      })
      .filter(function (c) { return c.items.length; });
    var phone = s.phone || '(702) 623-6696';
    return {
      categories: cats, hours: hours(s.hours),
      phone: phone, phoneHref: 'tel:+1' + phone.replace(/\D/g, '').slice(-10),
      address: s.address, mapUrl: s.map_url,
      tax: s.tax_rate, delivery: { fee: s.delivery_fee, min: s.delivery_minimum, radius: (s.delivery_radius_miles || 5) + ' miles' },
      lunch: { start: s.lunch_special_start, end: s.lunch_special_end, up: s.lunch_after_hours_upcharge },
      ordering: s.ordering_enabled !== false, isOpen: s.is_open, closedReason: s.closed_reason,
      banner: s.announcement_banner || '', zelle: s.zelle_to
    };
  }
  function use(m, from) {
    var d = adapt(m);
    if (!d.categories.length) throw new Error('empty menu');
    window.DTLA = d; window.DTLA_SOURCE = from; boot();
  }

  // A copy from the last page view (under a minute old) opens the next page instantly.
  try {
    var c = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (c && Date.now() - c.t < FRESH) { use(c.m, 'base44-cached'); return; }
  } catch (e) {}

  var ctl = window.AbortController ? new AbortController() : null;
  var timer = setTimeout(function () { if (ctl) ctl.abort(); fallback(); }, TIMEOUT);
  fetch(API + '/api/public/menu', { signal: ctl && ctl.signal, cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (m) {
      clearTimeout(timer); if (started) return;
      use(m, 'base44');
      try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), m: m })); } catch (e) {}
    })
    .catch(function (e) { clearTimeout(timer); console.warn('Live menu unavailable, using the built-in menu:', e); fallback(); });
})();
