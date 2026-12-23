// Analytics (Umami). Never loads if the browser sends Global Privacy Control or
// Do Not Track, or if the visitor opted out on the privacy page.
var OPT_OUT = 'umami.disabled';
function optedOut() {
  try { return !!localStorage.getItem(OPT_OUT); } catch (e) { return false; }
}
var signal = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
if (!signal && !optedOut() && /(^|\.)johnpcavanaugh\.com$/.test(location.hostname)) {
  var u = document.createElement('script');
  u.src = 'https://cloud.umami.is/script.js';
  u.dataset.websiteId = '149889af-f9c3-4bf7-92f7-9495e162f4c6';
  u.dataset.excludeSearch = 'true';
  document.head.appendChild(u);
}

// Opt-out button on the privacy page.
var out = document.getElementById('opt-out-button');
if (out) {
  var note = document.getElementById('opt-out-status');
  var show = function () {
    out.textContent = optedOut() ? 'Count my visits again' : 'Don’t count my visits';
    note.textContent = optedOut() ? 'Your visits aren’t being counted in this browser.' : '';
  };
  if (signal) {
    out.hidden = true;
    note.textContent = 'Your browser already asks sites not to track you, so your visits aren’t being counted.';
  } else show();
  out.addEventListener('click', function () {
    try { if (optedOut()) localStorage.removeItem(OPT_OUT); else localStorage.setItem(OPT_OUT, '1'); show(); }
    catch (e) { note.textContent = 'This browser won’t let the site save your choice. Turning on Global Privacy Control or Do Not Track also works.'; }
  });
}

document.querySelectorAll('[data-year]').forEach(function (el) {
  el.textContent = new Date().getFullYear();
});

// Hero: clear or restore the blurred letters.
var swap = document.getElementById('letters');
if (swap) swap.addEventListener('click', function () {
  var on = document.getElementById('question').classList.toggle('back');
  swap.textContent = on ? 'Blur it again' : 'Clear the blur';
});

// Copy the program bio.
var copy = document.getElementById('copy-bio');
if (copy) copy.addEventListener('click', function () {
  var text = document.getElementById('bio').textContent.trim().replace(/\s+/g, ' ');
  navigator.clipboard.writeText(text).then(
    function () { copy.textContent = 'Bio copied'; },
    function () { copy.textContent = 'Select the text to copy it'; }
  );
});
