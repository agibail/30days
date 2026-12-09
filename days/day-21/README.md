---
title: Music Atlas
date: 2026-11-19
type: website
---

A globe of music released around the world in the last 7, 30 or 90 days. Zoomed out it's a spinning planet glowing with new releases; scroll to zoom in, drag to turn, and the cursor becomes a **magnifying glass** that shows the coastlines, borders, cities and release titles under it, while the side panel lists everything inside the lens (cover, artist, date, where they're from, link to the record).

**All time**: pick *All time* to get a year slider from 1900 to 2026, a *Whole decade* switch and a *Play* button that steps through the years while the globe turns. Each year is sampled from MusicBrainz country by country (worldwide first, then Japan, Brazil, the UK, Germany, France, Nigeria, India, Mexico…), about 600 releases per year, and *sample 6 more countries* keeps digging. Old Soviet, East German, Yugoslav and Czechoslovak release codes are mapped onto today's map.

**Where the data comes from**
- **MusicBrainz** (amber): the open music database. ListenBrainz's "fresh releases" feed gives every MusicBrainz release with an exact date in the window (about 10,000 a month) in one request. Most digital releases are filed as "Worldwide", so each one is placed where its **artist** is from, looked up live in MusicBrainz 100 artists at a time.
- **U.S. Copyright Office** (teal): new music and sound-recording registrations from the Public Records System. That API blocks browser requests, so `site/fetch-copyright.sh` (curl + jq) snapshots it into `copyright.js`. Run it again to refresh. Claimant addresses are cut down to city, state and country in the script; street addresses never reach the site.
- **Open-Meteo geocoding** turns city names into coordinates. Filled dots are placed at a known city; hollow rings only know the country, so their spot inside it is arbitrary.
- Lookups are cached in the browser, so the second visit fills in fast.

**What I learned**: MusicBrainz's search treats a year-only date ("2026") as matching every day of that year, so searching by date range mostly returns undated junk; ListenBrainz's feed sidesteps that. Nearly 9 in 10 new releases say "Worldwide" instead of a country, so the artist's hometown is the better signal for *where music comes from*. Discogs needs an account token and PRS/ASCAP/BMI repertoire databases have no open API, so they're not in it (yet).

MusicBrainz search only hands out the first few hundred results of any query (asking for offset 900 gets an error), so you can't page through a whole year. Splitting each year by country gets around that, and it spreads the dots across the globe instead of showing only the most-catalogued countries.
