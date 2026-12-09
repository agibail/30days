const DEFAULTS = { enabled: true, sites: {}, pausedUntil: 0, blocked: 0 };
const $ = (id) => document.getElementById(id);
const list = $('sites');

NOFEED_SITES.forEach((s) => {
  const li = document.createElement('li');
  li.innerHTML = `<label for="sw-${s.id}">${s.name}</label><input class="sw" type="checkbox" id="sw-${s.id}">`;
  li.querySelector('input').addEventListener('change', async (e) => {
    const { sites } = await chrome.storage.local.get(DEFAULTS);
    sites[s.id] = e.target.checked;
    chrome.storage.local.set({ sites });
  });
  list.appendChild(li);
});

function render(s) {
  const paused = s.pausedUntil > Date.now();
  const on = s.enabled && !paused;
  document.body.classList.toggle('off', !s.enabled);
  document.body.classList.toggle('paused', s.enabled && paused);
  $('power').setAttribute('aria-pressed', String(on));
  $('status').textContent = !s.enabled ? 'Off' : paused ? 'Paused' : 'On';
  const until = new Date(s.pausedUntil).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  $('line').textContent = !s.enabled ? 'Feeds are back to normal.'
    : paused ? `Paused until ${until}.` : 'Recommended feeds are hidden.';
  $('snooze').innerHTML = paused
    ? '<button data-min="0">Resume now</button>'
    : '<button data-min="15">Pause 15 min</button><button data-min="60">Pause 1 hr</button>';
  NOFEED_SITES.forEach((x) => { $('sw-' + x.id).checked = s.sites[x.id] !== false; });
  $('count').textContent = s.blocked.toLocaleString();
}

$('power').addEventListener('click', async () => {
  const s = await chrome.storage.local.get(DEFAULTS);
  const paused = s.pausedUntil > Date.now();
  // Tapping while paused resumes; otherwise it flips on/off.
  chrome.storage.local.set(paused ? { pausedUntil: 0 } : { enabled: !s.enabled, pausedUntil: 0 });
});

$('snooze').addEventListener('click', (e) => {
  const m = e.target.dataset && e.target.dataset.min;
  if (m === undefined) return;
  chrome.storage.local.set({ pausedUntil: +m ? Date.now() + m * 60000 : 0 });
});

chrome.storage.local.get(DEFAULTS, render);
chrome.storage.onChanged.addListener(() => chrome.storage.local.get(DEFAULTS, render));
