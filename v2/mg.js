/* Maid Green quote routing (staging). Exact ZIP lists per office.
   Michigan and Illinois lists are still a draft from each site's service areas; Petter to confirm.
   Live site: the form posts to the platform's form handler, which emails the office inbox and copies corporate. */
(function () {
  var me = document.currentScript, ROOT = (me && me.getAttribute('data-root')) || './';
  var CORP = 'info@maidgreen.com';
  var OFF = {
    miami:        { key: 'miami',      name: 'Miami',      phone: '305-757-0575',   to: CORP, cc: [] },              // office inbox to follow
    homestead:    { key: 'homestead',  name: 'Homestead',  phone: '1.877.753.6243', to: CORP, cc: [] },
    'upper-keys': { key: 'upperkeys',  name: 'Upper Keys', phone: '1.877.753.6243', to: CORP, cc: [] },
    bloomfield:   { key: 'bloomfield', name: 'Bloomfield', phone: '810-688-6243',   to: CORP, cc: [] },              // office inbox to follow
    novi:         { key: 'novi',       name: 'Novi',       phone: '313-389-6243',   to: 'info@maidgreennovi.com', cc: [CORP] },
    livonia:      { key: 'livonia',    name: 'Livonia',    phone: '734-648-6243',   to: 'info@maidgreenlivonia.com', cc: [CORP] },
    brighton:     { key: 'brighton',   name: 'Brighton',   phone: '248-972-6243',   to: 'info@maidgreenbrighton.com', cc: [CORP] },
    glenview:     { key: 'glenview',   name: 'Glenview',   phone: '872-228-6243',   to: 'glenview@maidgreen.com', cc: [CORP] },
    'fox-valley': { key: 'foxvalley',  name: 'Fox Valley', phone: '630-552-6243',   to: 'shine@maidgreen.com', cc: [CORP, 'maidgreenfoxvalley@gmail.com'] }
  };
  var LIST = {
    homestead: '33157 33189 33190 33170 33032 33033 33030 33031 33035 33034 33039',
    'upper-keys': '33037 33070 33036 33001',
    livonia: '48150 48152 48154 48170 48187 48188 48185 48186 48184 48120 48122 48123 48124 48126 48127 48128',
    novi: '48374 48375 48377 48390 48393 48382 48167 48168',
    brighton: '48114 48116 48380 48381 48189',
    bloomfield: '48301 48302 48303 48304 48322 48323 48324 48009 48025 48067 48068 48069 48071 48083 48084 48085 48098 48033 48034 48075 48076 48320 48340 48341 48342 48321 48326 48327 48328 48329 48383 48386',
    glenview: '60025 60026 60201 60202 60203 60204 60208 60209 60076 60077 60091 60093 60043 60712 60646 60301 60302 60304 60045 60040 60022 60523 60044 60062 60065 60035 60016 60018 60706 60053 60513 60526',
    'fox-valley': '60542 60502 60503 60504 60505 60506 60507 60568 60540 60563 60564 60565 60510 60134 60174 60175 60538 60187 60189 60543 60544 60585 60586 60560 60545 60554 60119',
    // ownership to confirm: South Lyon (Novi or Brighton), Farmington Hills (Novi or Bloomfield)
    pending: '48178 48331 48333 48334 48335 48336'
  };
  // Miami: Miami-Dade, Broward and South Palm Beach, minus the Homestead and Upper Keys ZIPs above (checked first)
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
  // used by the location finder on every page (returns the page's LOC key)
  window.MG_ROUTE = function (zip) { var r = route(zip); return OFF[r] ? OFF[r].key : r === 'pending' ? 'pending' : null; };

  function hidden(f, name, val) {
    var el = f.querySelector('input[type=hidden][name="' + name + '"]');
    if (!el) { el = document.createElement('input'); el.type = 'hidden'; el.name = name; f.appendChild(el); }
    el.value = val || '';
  }
  var qs = new URLSearchParams(location.search), keep = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid'].forEach(function (k) {
    var v = qs.get(k); try { if (v) sessionStorage.setItem('mg_' + k, v); keep[k] = v || sessionStorage.getItem('mg_' + k) || ''; } catch (e) { keep[k] = v || ''; }
  });
  var pickEl = document.querySelector('[data-pick]');
  var pick = qs.get('loc') || (pickEl && pickEl.getAttribute('data-pick'));
  if (pick === 'foxvalley') pick = 'fox-valley';
  if (pick === 'upperkeys') pick = 'upper-keys';
  var nb = function (p) { return p.replace(/-/g, '‑'); };

  document.querySelectorAll('form.qf').forEach(function (f) {
    var zi = f.querySelector('input[name=zip]'), out = f.querySelector('.zip-hit'), sel = f.querySelector('select[name=loc]');
    if (!zi) return;
    function show() {
      var z = zi.value.replace(/\D/g, '').slice(0, 5), r = route(z);
      if (out) out.className = 'zip-hit';
      if (!r) { if (out) out.textContent = ''; return r; }
      if (OFF[r]) {
        if (out) out.textContent = '✓ Maid Green ' + OFF[r].name + ' serves ' + z + '. Call ' + nb(OFF[r].phone) + '.';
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
      var r = show();
      if (!r) { zi.focus(); return; }
      var O = OFF[r];
      hidden(f, 'office', O ? 'Maid Green ' + O.name : r === 'pending' ? 'Office to confirm' : 'Outside territory');
      hidden(f, 'office_inbox', O ? O.to : CORP);
      hidden(f, 'cc', O ? O.cc.join(',') : '');
      hidden(f, 'lead_type', r === 'outside' ? 'Possible franchise lead' : 'Customer quote');
      hidden(f, 'source_page', location.href.split('?')[0]);
      Object.keys(keep).forEach(function (k) { hidden(f, k, keep[k]); });
      // Staging only: GitHub Pages has no backend, so nothing is sent. Go to the thank-you page (office only, no personal data in the URL).
      location.href = ROOT + 'thank-you/' + (O ? '?office=' + r : '');
    }, true);
  });
  if (pick && OFF[pick]) document.querySelectorAll('form.qf select[name=loc]').forEach(function (s) {
    [].forEach.call(s.options, function (o, i) { if (o.value === pick) s.selectedIndex = i; });
  });
})();
