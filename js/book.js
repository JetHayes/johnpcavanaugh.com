// Booking form. Sends to the Cloudflare Worker in /worker, which emails John.
// Umami only ever gets step names and the talk id, never what someone typed.
(function () {
  var ENDPOINT = 'https://forms.johnpcavanaugh.com/book';
  var EMAIL = 'bookings@johnpcavanaugh.com';
  var form = document.getElementById('book-form');
  var $ = function (id) { return document.getElementById(id); };
  var status = $('status'), send = $('send');

  var wanted = new URLSearchParams(location.search).get('talk');
  if (wanted && Array.from($('talk').options).some(function (o) { return o.value === wanted; })) $('talk').value = wanted;

  function label() {
    $('about-l').textContent = $('talk').value === 'custom' ? 'What topic do you have in mind?' : 'What are you planning? (optional)';
  }
  $('talk').addEventListener('change', label);
  label();

  function count(step) {
    try { window.umami.track(step, { talk: $('talk').value || 'undecided' }); } catch (e) { /* analytics blocked */ }
  }
  form.addEventListener('input', function () { count('form-started'); }, { once: true });

  $('unset').addEventListener('change', function () {
    $('low').disabled = $('high').disabled = this.checked;
  });

  function say(text, field) {
    status.textContent = text;
    status.classList.toggle('fail', !!text);
    if (field) field.focus();
  }
  function money(el) {
    var v = el.value.replace(/[$,\s]/g, '');
    var k = /k$/i.test(v);
    return Number(k ? v.slice(0, -1) || NaN : v) * (k ? 1000 : 1);
  }

  function problem() {
    if (!$('name').value.trim()) return ['Add your name.', $('name')];
    if (!$('email').value.trim() || !$('email').checkValidity()) return ['Add an email address I can reply to.', $('email')];
    if (!$('org').value.trim()) return ['Add your organization.', $('org')];
    if (!$('unset').checked) {
      if (!$('low').value.trim() && !$('high').value.trim()) return ['Add a budget range, or check the box if you haven’t set one.', $('low')];
      var bad = [$('low'), $('high')].find(function (el) { return el.value.trim() && !(money(el) >= 0); });
      if (bad) return ['Use numbers for the budget, like 5000.', bad];
      if ($('low').value.trim() && $('high').value.trim() && money($('low')) > money($('high'))) return ['The first budget number should be the smaller one.', $('low')];
    }
    if ($('talk').value === 'custom' && !$('about').value.trim()) return ['Tell me the topic you have in mind.', $('about')];
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var p = problem();
    if (p) return say(p[0], p[1]);
    say('');
    var data = Object.fromEntries(new FormData(form));
    data.unset = $('unset').checked;
    ['low', 'high'].forEach(function (k) { data[k] = !data.unset && $(k).value.trim() ? money($(k)) : null; });
    send.disabled = true;
    send.textContent = 'Sending';
    fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); })
      .then(function () {
        count('form-sent');
        var done = document.createElement('div');
        done.className = 'done';
        done.tabIndex = -1;
        done.innerHTML = '<h2>Sent. Talk soon.</h2><p>I’ll reply to your email within two business days. If you’d like to hear me first, <a href="index.html#watch">here are a few interviews</a>.</p>';
        form.replaceWith(done);
        done.focus();
      })
      .catch(function () {
        send.disabled = false;
        send.textContent = 'Send to John';
        say('That didn’t go through, and everything you typed is still here. Try again, or email me at ' + EMAIL + '.');
      });
  });
})();
