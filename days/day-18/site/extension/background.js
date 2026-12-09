// No Feed background: toolbar badge + icon, keyboard shortcut, snooze timer.
const DEFAULTS = { enabled: true, sites: {}, pausedUntil: 0, blocked: 0 };

const icons = (v) => ({ 16: `icons/${v}-16.png`, 32: `icons/${v}-32.png`, 48: `icons/${v}-48.png` });

async function refresh() {
  const s = await chrome.storage.local.get(DEFAULTS);
  const paused = s.pausedUntil > Date.now();
  const on = s.enabled && !paused;
  await chrome.action.setIcon({ path: icons(on ? 'on' : 'off') });
  await chrome.action.setBadgeText({ text: !s.enabled ? 'OFF' : paused ? 'II' : 'ON' });
  await chrome.action.setBadgeBackgroundColor({ color: !s.enabled ? '#8a867c' : paused ? '#f2b705' : '#1fbf5b' });
  if (chrome.action.setBadgeTextColor) await chrome.action.setBadgeTextColor({ color: '#111111' });
  await chrome.action.setTitle({
    title: !s.enabled ? 'No Feed: off (feeds allowed)'
      : paused ? 'No Feed: paused until ' + new Date(s.pausedUntil).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
      : 'No Feed: on (recommended feeds hidden)',
  });
  if (paused) chrome.alarms.create('unpause', { when: s.pausedUntil });
  else chrome.alarms.clear('unpause');
}

chrome.runtime.onInstalled.addListener(async () => {
  const s = await chrome.storage.local.get(DEFAULTS);
  await chrome.storage.local.set(s); // fill in anything missing
  refresh();
});
chrome.runtime.onStartup.addListener(refresh);
chrome.storage.onChanged.addListener(refresh);

chrome.alarms.onAlarm.addListener((a) => {
  if (a.name === 'unpause') chrome.storage.local.set({ pausedUntil: 0 });
});

chrome.commands.onCommand.addListener(async (cmd) => {
  if (cmd !== 'toggle-nofeed') return;
  const s = await chrome.storage.local.get(DEFAULTS);
  chrome.storage.local.set({ enabled: !s.enabled, pausedUntil: 0 });
});
