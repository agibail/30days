---
title: No Feed
date: 2026-11-16
type: website
---

A switch for my browser that turns off "recommended for you" content, like an ad blocker or a VPN toggle. With it on, I only see what I search for.

**The extension** (Chrome / Arc / Edge / Brave, in `site/extension/`, downloadable as `no-feed.zip`):

- Algorithmic home feeds (YouTube home, TikTok For You, Instagram Explore and Reels, Reddit Popular, X Explore, Pinterest home, Facebook News Feed, Threads, Spotify home, Netflix rows, Amazon home, LinkedIn feed) are covered with a search box for that site, plus a link to the non-algorithmic option where one exists (Subscriptions, Following, My List).
- Recommendation panels on other pages are hidden: YouTube's Up next sidebar, end screens and autoplay, Shorts shelves, X trends and Who to follow, Amazon's "customers also bought" and sponsored results.
- Shorts and Reels open as single videos instead of an endless swipe feed.
- Toolbar badge shows ON / OFF / paused. Flip it from the popup or with Alt+Shift+F, pause it for 15 min or 1 hr, switch individual sites off, or "show the feed this once".

**The page** explains it, demos the switch, and has a "search, don't scroll" box that jumps straight to search results on any of those sites (no extension needed).

Made with plain JavaScript, Manifest V3. Learned: a full-page cover for feed URLs holds up much better than chasing each site's CSS class names, which change all the time. Safari would need an Xcode app, so it's Chrome-family only for now.
