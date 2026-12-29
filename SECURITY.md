# Permissions

- **messagesRead, accountsRead**: find the sender of the messages on screen, read the mail
  provider's sender check, and, for an opened message, its links and attachment names.
- **addressBooks**: use contact photos, compare sender names with contact names, and save a picture
  to a new contact.
- **storage**: keep settings and saved pictures.
- **menus**: the right-click entries.
- **<all_urls>**: fetch pictures from the sources in `providers/`.
- **Experiment (`api/headerApi.js`)**: draw badges in the message list and message header. This is
  why Thunderbird says the add-on has full, unrestricted access.
