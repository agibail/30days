// No Feed: the list of sites and what counts as "recommended" on each.
//
//  feed(url)     true on pages that are an algorithmic feed. Those get covered
//                by a search box instead.
//  redirect(url) optional: send an endless-scroll player to a plain page.
//  hide          CSS selectors for recommendation blocks on other pages.
//  alts          non-algorithmic places you chose yourself (subscriptions, following).
//  search        search URL, %s is replaced with the query.
//  tick(url)     optional: small fix-ups run while No Feed is on.
//
// Sites change their markup often, so the selectors are best effort.

const path = (u) => u.pathname.replace(/\/+$/, '') || '/';

const NOFEED_SITES = [
  {
    id: 'youtube', name: 'YouTube', hosts: ['youtube.com'],
    search: 'https://www.youtube.com/results?search_query=%s',
    feed: (u) => ['/', '/feed/trending', '/feed/explore', '/gaming', '/feed/storefront'].includes(path(u)),
    redirect: (u) => {
      const m = u.pathname.match(/^\/shorts\/([\w-]+)/);
      return m ? '/watch?v=' + m[1] : null;
    },
    alts: [{ label: 'Subscriptions', href: '/feed/subscriptions' }, { label: 'Your library', href: '/feed/you' }],
    hide: [
      '#secondary #related',
      'ytd-watch-next-secondary-results-renderer',
      '.ytp-endscreen-content', '.ytp-ce-element', '.ytp-fullscreen-grid', '.videowall-endscreen',
      '.ytp-autonav-endscreen-countdown-overlay', '.ytp-autonav-endscreen-upnext-container',
      'ytd-reel-shelf-renderer', 'ytd-rich-shelf-renderer[is-shorts]', 'grid-shelf-view-model',
      'ytd-guide-entry-renderer:has(a[href^="/shorts"])', 'ytd-mini-guide-entry-renderer[aria-label="Shorts"]',
      'ytd-guide-entry-renderer:has(a[href="/feed/trending"])',
      'ytd-search ytd-shelf-renderer', 'ytd-search ytd-horizontal-card-list-renderer',
    ],
    tick: (u) => {
      // Switch autoplay off once per tab so the next video doesn't start on its own.
      if (u.pathname !== '/watch' || sessionStorage.getItem('nofeed-autoplay')) return;
      const b = document.querySelector('.ytp-autonav-toggle-button[aria-checked="true"]');
      if (b) { b.click(); sessionStorage.setItem('nofeed-autoplay', '1'); }
    },
  },
  {
    id: 'instagram', name: 'Instagram', hosts: ['instagram.com'],
    search: 'https://www.instagram.com/explore/search/keyword/?q=%s',
    feed: (u) => (path(u) === '/' && u.searchParams.get('variant') !== 'following')
      || ['/explore', '/reels'].includes(path(u)),
    redirect: (u) => {
      const m = u.pathname.match(/^\/reels\/([\w-]+)/);
      return m ? '/p/' + m[1] + '/' : null;
    },
    alts: [{ label: 'Following (newest first)', href: '/?variant=following' }],
    hide: ['a[href="/explore/"]', 'a[href="/reels/"]'],
  },
  {
    id: 'tiktok', name: 'TikTok', hosts: ['tiktok.com'],
    search: 'https://www.tiktok.com/search?q=%s',
    feed: (u) => ['/', '/foryou', '/en', '/explore', '/live'].includes(path(u)),
    alts: [{ label: 'Following', href: '/following' }],
    hide: ['a[href="/explore"]', 'a[href="/foryou"]', '[data-e2e="recommend-list-item-container"]'],
  },
  {
    id: 'x', name: 'X / Twitter', hosts: ['x.com', 'twitter.com'],
    search: 'https://x.com/search?q=%s&f=live',
    feed: (u) => ['/explore', '/i/trends'].includes(path(u)) || u.pathname.startsWith('/explore/tabs'),
    hide: [
      '[data-testid="sidebarColumn"] section',
      '[data-testid="sidebarColumn"] aside',
      '[aria-label="Timeline: Trending now"]',
      '[aria-label="Who to follow"]',
    ],
    tick: (u) => {
      // On Home, pick the "Following" tab instead of "For you".
      if (path(u) !== '/home') return;
      const tabs = [...document.querySelectorAll('[role="tab"]')];
      const following = tabs.find((t) => t.textContent.trim() === 'Following');
      if (following && following.getAttribute('aria-selected') !== 'true') following.click();
    },
  },
  {
    id: 'facebook', name: 'Facebook', hosts: ['facebook.com'],
    search: 'https://www.facebook.com/search/top/?q=%s',
    feed: (u) => (['/', '/home.php'].includes(path(u)) && u.searchParams.get('sk') !== 'h_chr')
      || /^\/(watch|reel|reels)(\/|$)/.test(u.pathname) && !u.searchParams.get('v'),
    alts: [{ label: 'Feeds (friends, newest first)', href: '/?filter=all&sk=h_chr' }],
    hide: ['[aria-label="Reels"]', '[aria-label="Stories"]', '[aria-label="People you may know"]'],
  },
  {
    id: 'reddit', name: 'Reddit', hosts: ['reddit.com'],
    search: 'https://www.reddit.com/search/?q=%s',
    feed: (u) => ['/', '/best', '/hot', '/new', '/top', '/rising', '/r/popular', '/r/all', '/explore'].includes(path(u)),
    hide: [
      '#popular-communities-list', '[aria-label="Popular Communities"]',
      'a[href="/r/popular/"]', 'a[href="/r/all/"]', 'a[href^="/explore"]',
      'shreddit-recent-posts', 'recent-posts',
    ],
  },
  {
    id: 'linkedin', name: 'LinkedIn', hosts: ['linkedin.com'],
    search: 'https://www.linkedin.com/search/results/all/?keywords=%s',
    feed: (u) => path(u) === '/feed',
    hide: ['aside.scaffold-layout__aside', '.feed-follows-module', '[data-view-name="news-module"]'],
  },
  {
    id: 'pinterest', name: 'Pinterest', hosts: ['pinterest.com'],
    search: 'https://www.pinterest.com/search/pins/?q=%s',
    feed: (u) => ['/', '/today', '/ideas', '/homefeed'].includes(path(u)),
    hide: ['[data-test-id="related-pins"]', '[data-test-id="relatedPins"]', '[data-test-id="more-ideas"]'],
  },
  {
    id: 'threads', name: 'Threads', hosts: ['threads.net', 'threads.com'],
    search: 'https://www.threads.com/search?q=%s',
    feed: (u) => path(u) === '/',
    alts: [{ label: 'Following', href: '/following' }],
    hide: [],
  },
  {
    id: 'spotify', name: 'Spotify', hosts: ['open.spotify.com'],
    search: 'https://open.spotify.com/search/%s',
    feed: (u) => path(u) === '/',
    alts: [{ label: 'Your library', href: '/collection' }],
    hide: [],
  },
  {
    id: 'netflix', name: 'Netflix', hosts: ['netflix.com'],
    search: 'https://www.netflix.com/search?q=%s',
    feed: (u) => ['/browse', '/latest', '/browse/genre'].includes(path(u)) || u.pathname.startsWith('/browse/genre/'),
    alts: [{ label: 'My List', href: '/browse/my-list' }],
    hide: [],
  },
  {
    id: 'amazon', name: 'Amazon', hosts: ['amazon.com'],
    search: 'https://www.amazon.com/s?k=%s',
    feed: (u) => path(u) === '/',
    alts: [{ label: 'Your orders', href: '/gp/css/order-history' }],
    hide: [
      '#rhf', '.rhf-frame', '#sp_detail', '#sp_detail2', '#similarities_feature_div',
      '[id*="sims-feature"]', '[cel_widget_id*="sims" i]',
      '[data-component-type="sp-sponsored-result"]',
    ],
  },
];
