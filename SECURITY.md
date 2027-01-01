# Permissions

- **messagesRead, accountsRead**: find the sender of the messages on screen, read the mail
  provider's sender check, and, for an opened message, its links and attachment names.
- **addressBooks**: use contact photos, compare sender names with contact names, and save an image
  to a new contact.
- **storage**: keep settings and saved images.
- **menus**: the right-click entries.
- **sensitiveDataUpload**: send a sender's domain or hashed address to the image services, only
  after you agree.
- **<all_urls>**: fetch images from the sources in `providers/`.
- **Experiment (`api/headerApi.js`)**: draw badges in the message list and message header. This is
  why Thunderbird says the add-on has full, unrestricted access.
