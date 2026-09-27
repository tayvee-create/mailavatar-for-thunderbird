# Auto Profile Picture

A Thunderbird add-on that automatically fetches and displays profile pictures for email senders — in the message header, and optionally in the inbox list.

## Overview

Auto Profile Picture puts a face next to your mail: the sender's contact photo, their organisation's verified BIMI logo, an avatar from Gravatar, or cleanly styled initials.

Version 2.6.0 introduces a massive overhaul focused on **speed on large folders**, **fine-grained privacy controls**, and **customization**.

Special thanks to **[Sergio Hernández (El-Mundos)](https://github.com/El-Mundos)** and **[Clément Gayot](https://github.com/clement-gayot)** whose work on [thunderbird-better-profile-pictures](https://github.com/El-Mundos/thunderbird-better-profile-pictures) contributed the viewport-rendering engine, privacy pipeline, SVG rasterization, and settings redesign.

## What changed

**Performance**

- The inbox list is no longer re-scanned on every message open.
- Avatars render from the viewport only, instead of the entire row set.
- Hard ceilings on rows walked per pass, so a large folder cannot stall the UI.
- Correspondent resolution is memoized per message.
- Recycled rows repaint from a main-process cache rather than refetching.
- Fixed a runaway folder scan triggered when `firstDisplayedMessageId` was NaN.

**Privacy**

- Online lookups are configurable: choose the sources, or restrict them with a
  privacy mode. BIMI, Gravatar and DuckDuckGo are on by default.
- Libravatar and the favicon-webpage fallback were dropped from the default
  chains. The latter downloaded a sender's whole homepage just to hunt for a
  `<link rel="icon">` tag — a lot of traffic, and an odd thing to do given an
  icon reads as a trust signal.

**Features**

- A configurable provider chain, so you choose which sources are tried and in
  what order.
- Per-sender rules to pin a specific picture or hide one entirely.
- Cache lifetimes you set yourself, for both hits and misses.
- Picture shape and initials colour.
- A rebuilt settings page.

## Install & Build

Build the `.xpi` package yourself:

```bash
git clone https://github.com/noam-sc/thunderbird-auto-profile-picture
cd thunderbird-auto-profile-picture
git archive --format=zip -o auto-profile-picture.xpi HEAD
```

In Thunderbird, go to **Add-ons and Themes → the gear icon → Install Add-on From File**, and select `auto-profile-picture.xpi`.

The package is built from git tracked files minus development tooling and tests declared with `export-ignore` in `.gitattributes`. Every entry carries the commit's timestamp, making builds reproducible.

### Compatibility

Requires Thunderbird 128 or later (up to 157). Supports both table and card views.

## Provenance

The history carries upstream's own commits up to 2.5.0 (the merge of pull
request #25), recovered from a public fork after the original repository became
unreachable. 2.5.1 was published without its source, so the three commits that
follow were reconstructed from the package on addons.thunderbird.net; each says
so, and credits Noam SCHMITT as co-author. The fork's commits are replayed on
top with their original authors and dates, and where one had to be adapted to
2.5.1, its message ends with a replay note saying how.

The history was rebuilt this way by Clément Gayot, who also contributed the
security fixes listed in the [changelog](CHANGELOG.md).

Every commit message carries its reasoning.

## Licence

Mozilla Public License 2.0 — see [LICENSE](LICENSE).

Upstream work is Copyright (c) Noam SCHMITT, under the same licence. See
[NOTICE](NOTICE) for attribution, including two third-party components whose
headers were lost before this fork: `libs/ical.js` (a minified build of
[ICAL.js][icaljs], MPL-2.0) and the vendored [Pico CSS][pico] subset in the
settings stylesheet (MIT).

[icaljs]: https://github.com/kewisch/ical.js
[pico]: https://github.com/picocss/pico
