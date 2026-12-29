# MailAvatar for Thunderbird

A Thunderbird add-on that shows a picture or initials beside each sender, and a red warning
triangle when something about an email needs care.

> **A sender picture does not mean an email is safe.** It is your responsibility to check that a
> sender is safe before you click a link, open a file or reply. This add-on is provided as is,
> without warranty, and to the extent the law allows, the developer accepts no liability for any
> loss or damage arising from its use.

Not affiliated with or endorsed by Mozilla or Thunderbird.

**Status:** an early version, tried on one Mac with Thunderbird 162. It is not on the Thunderbird
add-ons site.

## What it does

- Shows the sender's photo, their organisation's logo, or coloured initials.
- Shows a picture only when your mail provider's sender check (DMARC) passed.
- Shows a red triangle for a failed sender check, a name that does not match the address, a link
  that reads as one website but goes to another, or an attachment that can run code. Links and
  attachments are checked only in emails you open.
- Right-click a message, **Why this badge?**, for the reason.
- Right-click a message to choose your own picture for a sender.

The checks are simple. They miss plenty of tricks and can be wrong.

## Privacy

Online picture lookups tell those services the sender's domain or a hash of their address. You can
turn them off in the settings. See [PRIVACY.md](PRIVACY.md).

## Permission warning

Thunderbird will say the add-on has full, unrestricted access. It uses a Thunderbird "Experiment"
to draw in the message list, and Thunderbird shows that warning for any add-on that does.
See [SECURITY.md](SECURITY.md).

## Install

1. Build the file (on a Mac or Linux):

   ```
   mkdir -p dist && zip -r dist/mailavatar-0.6.2.xpi manifest.json background.js api src providers settings libs images _locales choose why LICENSE NOTICE
   ```

2. In Thunderbird: **Add-ons and Themes**, cog menu, **Install Add-on From File…**.

Turn off Auto Profile Picture first if you have it.

## Credits and licence

MailAvatar is a modified version of
[Auto Profile Picture](https://codeberg.org/noam-sc/auto-profile-picture) 2.6.0 by Noam Schmitt
and contributors. It is licensed under the Mozilla Public License 2.0: see [LICENSE](LICENSE)
and [NOTICE](NOTICE).
