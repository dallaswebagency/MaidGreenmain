/* Maid Green quote routing (staging). Exact ZIP lists per office.
   DRAFT: built from the cities each Maid Green site lists. Petter to confirm which office owns each city/ZIP.
   Live site: the form posts to the platform's form handler, which emails the office inbox with a copy to corporate. */
(function () {
  var me = document.currentScript, ROOT = (me && me.getAttribute('data-root')) || './';
  var CORP = 'info@maidgreen.com';
  var OFF = {
    miami:      { name: 'Miami',      phone: '305-757-0575', inbox: 'maidgreen@gmail.com' },
    bloomfield: { name: 'Bloomfield', phone: '810-688-6243', inbox: 'Bloomfield@maidgreen.com' },
    novi:       { name: 'Novi',       phone: '313-389-6243', inbox: 'Novi@maidgreen.com' },
    livonia:    { name: 'Livonia',    phone: '734-648-6243', inbox: 'Livonia@maidgreen.com' },
    glenview:   { name: 'Glenview',   phone: '872-228-6243', inbox: 'Glenview@maidgreen.com' },
    'fox-valley': { name: 'Fox Valley', phone: '630-552-6243', inbox: 'Foxvalley@maidgreen.com' }
  };
  var LIST = {
    livonia: '48150 48152 48154 48170 48187 48188 48185 48186 48184 48120 48122 48123 48124 48126 48127 48128',
    novi: '48374 48375 48377 48390 48393 48382 48167 48168 48178',
    bloomfield: '48301 48302 48303 48304 48322 48323 48324 48009 48025 48067 48068 48069 48071 48083 48084 48085 48098 48033 48034 48075 48076 48320 48340 48341 48342 48321 48326 48327 48328 48329 48383 48386',
    glenview: '60025 60026 60201 60202 60203 60204 60208 60209 60076 60077 60091 60093 60043 60712 60646 60513 60526 60301 60302 60304 60045 60040 60022 60523 60044 60062 60065 60035 60016 60018 60706 60053',
    'fox-valley': '60542 60502 60503 60504 60505 60506 60507 60568 60540 60563 60564 60565 60510 60134 60174 60175 60538 60187 60189 60543 60544 60585 60586 60560 60545 60554 60119',
    pending: '48331 48333 48334 48335 48336'
  };
  // Miami-Dade, Broward and South Palm Beach (Boca Raton, Delray Beach, Boynton Beach)
  var MIAMI = [[33004, 33035], [33038, 33039], [33053, 33069], [33071, 33199], [33231, 33299], [33301, 33394], [33424, 33437], [33441, 33448], [33472, 33474], [33481, 33499]];
  var MAP = {};
  Object.keys(LIST).forEach(function (k) { LIST[k].split(' ').forEach(function (z) { MAP[z] = k; }); });
  function route(zip) {
    if (!/^\d{5}$/.test(zip)) return null;
    if (MAP[zip]) return MAP[zip];
    var n = +zip;
    for (var i = 0; i < MIAMI.length; i++) if (n >= MIAMI[i][0] && n <= MIAMI[i][1]) return 'miami';
    return 'outside';
  }
  function hidden(f, name, val) {
    var el = f.querySelector('input[type=hidden][name="' + name + '"]');
    if (!el) { el = document.createElement('input'); el.type = 'hidden'; el.name = name; f.appendChild(el); }
    el.value = val || '';
  }
  var qs = new URLSearchParams(location.search), keep = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid'].forEach(function (k) {
    var v = qs.get(k); try { if (v) sessionStorage.setItem('mg_' + k, v); keep[k] = v || sessionStorage.getItem('mg_' + k) || ''; } catch (e) { keep[k] = v || ''; }
  });
  var pick = qs.get('loc') || (document.querySelector('[data-pick]') || {}).getAttribute && document.querySelector('[data-pick]') && document.querySelector('[data-pick]').getAttribute('data-pick');
  if (pick === 'foxvalley') pick = 'fox-valley';

  document.querySelectorAll('form.qf').forEach(function (f) {
    var zi = f.querySelector('input[name=zip]'), out = f.querySelector('.zip-hit'), sel = f.querySelector('select[name=loc]');
    if (!zi) return;
    function show() {
      var z = zi.value.replace(/\D/g, '').slice(0, 5), r = route(z);
      if (out) out.className = 'zip-hit';
      if (!r) { if (out) out.textContent = ''; return r; }
      if (OFF[r]) {
        if (out) out.textContent = '✓ Maid Green ' + OFF[r].name + ' serves ' + z + '. Call ' + OFF[r].phone.replace(/-/g, '\u2011') + '.';
        if (sel) [].forEach.call(sel.options, function (o, i) { if (o.value === r) sel.selectedIndex = i; });
      } else if (r === 'pending') {
        if (out) out.textContent = '✓ We serve ' + z + '. Your local Maid Green team will reach out.';
      } else if (out) {
        out.className = 'zip-hit warn';
        out.textContent = 'We don’t have a team in ' + z + ' yet. Send your request and our corporate team will follow up.';
      }
      return r;
    }
    zi.addEventListener('input', show);
    f.addEventListener('submit', function (e) {
      e.preventDefault(); e.stopImmediatePropagation();
      var r = show(), z = zi.value.replace(/\D/g, '');
      if (!r) { zi.focus(); return; }
      var office = OFF[r] ? r : (sel && sel.value) || '';
      hidden(f, 'office', OFF[r] ? 'Maid Green ' + OFF[r].name : r === 'pending' ? 'Office to confirm' : 'Outside territory');
      hidden(f, 'office_inbox', OFF[r] ? OFF[r].inbox : CORP);
      hidden(f, 'cc', CORP);
      hidden(f, 'lead_type', r === 'outside' ? 'Possible franchise lead' : 'Customer quote');
      hidden(f, 'source_page', location.href.split('?')[0]);
      Object.keys(keep).forEach(function (k) { hidden(f, k, keep[k]); });
      // Staging only: no backend on GitHub Pages, so nothing is sent. Go to the thank-you page (office only, no personal data in the URL).
      location.href = ROOT + 'thank-you/' + (office && OFF[office] ? '?office=' + office : '');
    }, true);
  });
  if (pick && OFF[pick]) document.querySelectorAll('form.qf select[name=loc]').forEach(function (s) {
    [].forEach.call(s.options, function (o, i) { if (o.value === pick) s.selectedIndex = i; });
  });
})();
