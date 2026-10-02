<div align="center">
<a href="https://addons.thunderbird.net/thunderbird/addon/auto-profile-picture/">
<img src="images/icon.svg" alt="Logo" width="80" height="80">
</a>
<h3 align="center">Auto Profile Picture</h3>
<h4 align="center">Mozilla Thunderbird Add-on</h4>
<p align="center">
Upgrade your Thunderbird experience with intelligent sender visualization that transforms how you identify and manage emails.
<br/>
<br/>
<a href="https://addons.thunderbird.net/thunderbird/addon/auto-profile-picture/"><strong>Install on the official Thunderbird add-ons website »</strong></a>
</p>
</div>

![Daily users](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Faddons.thunderbird.net%2Fapi%2Fv4%2Faddons%2Faddon%2Fauto-profile-picture%2F&query=%24.average_daily_users&label=daily%20users&color=%2300b294&cacheSeconds=604800&logo=thunderbird&logoColor=%23ffffff)
![Latest version on the Thunderbird marketplace](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Faddons.thunderbird.net%2Fapi%2Fv4%2Faddons%2Faddon%2Fauto-profile-picture%2F&query=%24.current_version.version&label=latest%20version&logo=thunderbird&logoColor=%23ffffff)
![GitHub Release](https://img.shields.io/github/v/release/noam-sc/thunderbird-auto-profile-picture?label=github%20release&logo=github)

## About The Extension

![Preview in message header](images/screen.webp)

Upgrade your inbox with clearer, more recognizable sender visuals — making email management smoother and more intuitive.

- **Automated Profile Images**: Replaces default grey sender icons with their **company logos**, **Gravatar avatars**, or styled initials for a cleaner, more organized inbox. 🏢
- **High Performance on Large Folders**: Viewport-only rendering pipeline with memoized lookups and shared domain queries ensures smooth scrolling on folders with thousands of messages. ⚡
- **Privacy Controls**: Choose which online sources to query or select a privacy mode (*Off*, *Balanced* with DNS-only BIMI, or *Strict* for completely offline address-book & initials). 🔒
- **Per-Sender Rules**: Pin a specific picture or hide pictures entirely for specific senders or domains. 🎯
- **Automatic Contact Pictures**: Automatically assigns a profile picture to contacts when you save them without a photo. 👥✨
- **Inbox & Message Header Customization**: Adds profile images to both your **inbox list** (table and cards view) and **message headers**. 📧🖼️
- **BIMI Support**: Supports **Brand Indicators for Message Identification (BIMI)** with SVG rasterization to safely display official logos from companies. ✅🔒
- Compatible with Thunderbird extension Thunderbird Conversations.

![Preview in inbox list](images/inboxList_square.webp)

## Installation

Official installation from [Thunderbird Add-on site](https://addons.thunderbird.net/):

- Download and install [Auto Profile Picture](https://addons.thunderbird.net/thunderbird/addon/auto-profile-picture/) via the `Add-ons Manager`.
- From the [Thunderbird Menu Bar](https://support.mozilla.org/en-US/kb/display-thunderbird-menus-and-toolbar), select `Add-ons and Themes` to open the menu.
- In the search field, type `Auto Profile Picture` and press `Enter`.
- Click on the `+ Add to Thunderbird` button, then click `Add` on the confirmation dialog to confirm.

Install the XPI file directly:

- Download [GitHub XPI version](https://github.com/noam-sc/thunderbird-auto-profile-picture/releases/latest) via the `Add-ons Manager`.
- From the [Thunderbird Menu Bar](https://support.mozilla.org/en-US/kb/display-thunderbird-menus-and-toolbar), select `Add-ons and Themes` to open the menu.
- Click the gear icon and choose `Install Add-on From File…`
- Choose the downloaded XPI file, and click `Add`.

## Support this project

If you find this project useful, please consider supporting it by:

- 📝 [Writing a review](https://addons.thunderbird.net/thunderbird/addon/auto-profile-picture/reviews/) on the Thunderbird Add-ons website (ATN)
- ⭐️ Giving a Star on the GitHub repository.
- Contribute to the project by reporting bugs, suggesting new features, or submitting pull requests.

If you encounter any problem, please issue a bug report. If you have ideas for additional features, please issue a feature request.

## Contributing

Use this section to get started on developing this addon locally. Any contributions you make are **greatly appreciated**.

If you have a suggestion that would make this better, please fork the repo and create a pull request. You can also simply open an issue with the tag "enhancement".

### Prerequisites

- Mozilla Thunderbird (128.0+)
- Git
- Node.js

### Installation

- [Clone](https://docs.github.com/en/repositories/creating-and-managing-repositories/cloning-a-repository) this Git repository
- In Thunderbird Add-ons settings page, click on the gear icon
- Choose `Debug Add-ons`
- Click on `Load Temporary Add-on...`
- Select the `manifest.json` file in the root folder of this repository

### Build Package

To build the `.xpi` add-on package:

```bash
git archive --format=zip -o auto-profile-picture.xpi HEAD
```

### Tests & Lint

- Run `npm install` to install dependencies
- Run `npm test` to run the tests
- Run `npm run lint` to run the linter

## License

Distributed under the MPL 2.0 License. See [LICENSE](LICENSE) for more information.

## Credits

This add-on relies on and acknowledges these open source projects and contributors:

- [Mozilla Thunderbird](https://www.thunderbird.net/)
- [ICAL.js](https://github.com/kewisch/ical.js)
- [Pico CSS](https://github.com/picocss/pico) (settings UI)
- Extension contacts part: Auto Avatar extension by Seth Falco
- Extension icon: Iconsax Duotone Filled Icons collection by Iconsax
- Version 2.6.0 overhaul (viewport rendering engine, privacy pipeline, SVG rasterization, settings redesign):
  - [Sergio Hernández (El-Mundos)](https://github.com/El-Mundos)
  - [Clément Gayot](https://github.com/clement-gayot)
