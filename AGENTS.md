---
alwaysApply: true
---

# Auto Profile Picture Extension - Project Architecture

This is a Mozilla Thunderbird extension that automatically fetches and displays profile pictures for email senders.

## Core Architecture

### Entry Points

- [background.js](mdc:background.js) - Main extension entry point, initializes all services
- [manifest.json](mdc:manifest.json) - Extension manifest (version 2.6.0+, requires TB 128.0+)

### Service Layer (`src/`)

Core services follow a single-responsibility pattern:

- [AvatarService.js](mdc:src/AvatarService.js) - Manages avatar URLs with session caching and fast paint resolution
- [ProfilePictureFetcher.js](mdc:src/ProfilePictureFetcher.js) - Fetches avatars using provider strategies and privacy modes
- [DomainLookups.js](mdc:src/DomainLookups.js) - Coordinates shared domain lookups and deduplication
- [DomainOverrides.js](mdc:src/DomainOverrides.js) - Manages per-sender / domain rules (pinning/hiding)
- [MailService.js](mdc:src/MailService.js) - Handles email-related operations and alias unmasking
- [ContactsService.js](mdc:src/ContactsService.js) - Manages Thunderbird contacts integration
- [MessagesService.js](mdc:src/MessagesService.js) - Processes viewport-only message list rows
- [CacheStorage.js](mdc:src/CacheStorage.js) - Persistent storage management with TTL expiry
- [ImageConverter.js](mdc:src/ImageConverter.js) - Converts and rasterizes images (including SVGs) to data URLs
- [Author.js](mdc:src/Author.js) - Represents email author with parsing and memoization
- [RecipientInitial.js](mdc:src/RecipientInitial.js) - Generates initials and deterministic colors

### Provider Pattern (`providers/`)

Avatar providers implement the [Provider.js](mdc:providers/Provider.js) base class:

- [registry.js](mdc:providers/registry.js) - Defines provider configurations, privacy levels, and defaults
- [ProviderFactory.js](mdc:providers/ProviderFactory.js) - Creates provider instances based on settings
- Each provider (Gravatar, Google, BIMI, etc.) implements `async getUrl(author)`
- Providers have a `scope` property: `Scope.DOMAIN` or `Scope.EMAIL`

### Strategy Pattern (`src/strategies/`)

Multiple strategies for avatar fetching:

- [AvatarStrategy.js](mdc:src/strategies/AvatarStrategy.js) - Base strategy class
- [CacheStrategy.js](mdc:src/strategies/CacheStrategy.js) - Check cache first
- [ContactsStrategy.js](mdc:src/strategies/ContactsStrategy.js) - Check Thunderbird contacts
- [OnlineStrategy.js](mdc:src/strategies/OnlineStrategy.js) - Fetch from providers according to privacy mode

### Experiment API (`api/`)

- [headerApi.js](mdc:api/headerApi.js) - Custom WebExtension API for UI modifications (viewport-only rendering, canvas fallback, header injection)
- [headerApi.json](mdc:api/headerApi.json) - API schema definition

### Settings Management (`settings/`)

- [SettingsManager.js](mdc:settings/SettingsManager.js) - Manages extension settings
- [defaultSettings.js](mdc:settings/defaultSettings.js) - Default configuration values
- [options/](mdc:settings/options/) - Settings UI (HTML/JS/CSS)

## Thunderbird Version Compatibility

### CSP Compliance

Thunderbird 145 introduced stricter Content Security Policy that broke data URL usage in img elements. TB 146 fixed this issue. The extension uses conditional rendering:

- **TB 145 only**: Canvas with `createImageBitmap()` for CSP-safe image rendering (workaround)
- **TB < 145 and TB 146+**: Traditional `<img>` elements with data URLs (standard approach)

### Version Detection

- Privileged context (headerApi.js): Uses `Services.appinfo.version`
- Extension context (options.js): Uses `browser.runtime.getBrowserInfo()`
- Default fallback: Assumes TB 145 (canvas approach for safety)

## Key Design Patterns

1. **Service Pattern**: Core functionality isolated in service classes
2. **Provider Pattern**: Pluggable avatar providers
3. **Strategy Pattern**: Composable avatar fetching strategies
4. **Factory Pattern**: Provider instantiation
5. **Caching**: Two-tier caching (session cache + persistent storage)

## Module System

- Uses ES6 modules (`type: "module"` in package.json)
- All imports use `.js` extensions
- No bundler - native ES modules in Thunderbird

## Testing

- Test framework: Mocha + Chai
- Tests located in `test/src/`
- Run with `npm test`
- Tests cover Author parsing, MailService, and RecipientInitial logic

## Other documentation

- For Javascript conventions, see @.cursor/rules/javascript-conventions.mdc
- For localization conventions, see @.cursor/rules/localization.mdc
- For provider implementation, see @.cursor/rules/provider-implementation.mdc
- For testing conventions, see @.cursor/rules/testing.mdc
- For Thunderbird APIs, see @.cursor/rules/thunderbird-apis.mdc