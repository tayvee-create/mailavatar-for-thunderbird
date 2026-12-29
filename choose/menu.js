import { assess } from "../src/HeaderBadge.js";

/**
 * The message list's right-click entries for one sender's picture.
 */
export function initSenderMenu(deps) {
  const { mailService, settingsManager, avatarService, displayInboxList } = deps;
  browser.runtime.onMessage.addListener((request) => {
    if (request.action === "explain") {
      return explain(request.id, deps);
    }
  });

  for (const [id, key] of [
    ["why-badge", "menuWhy"],
    ["choose-picture", "menuChoose"],
    ["reset-picture", "menuReset"],
  ]) {
    messenger.menus.create({
      id,
      title: browser.i18n.getMessage(key),
      contexts: ["message_list"],
    });
  }

  messenger.menus.onClicked.addListener(async (info) => {
    const message = info.selectedMessages?.messages[0];
    if (!message) {
      return;
    }
    if (info.menuItemId === "why-badge") {
      await messenger.windows.create({
        type: "popup",
        url: `why/why.html?id=${message.id}`,
        width: 460,
        height: 460,
      });
      return;
    }
    const author = await mailService.getCorrespondent(message, "inboxList");
    const email = author.getEmail().toLowerCase();
    if (!email) {
      return;
    }

    if (info.menuItemId === "choose-picture") {
      await messenger.windows.create({
        type: "popup",
        url: `choose/choose.html?email=${encodeURIComponent(email)}`,
        width: 420,
        height: 340,
      });
    } else if (info.menuItemId === "reset-picture") {
      const rules = await settingsManager.getDomainOverrides();
      await settingsManager.setDomainOverrides(
        rules.filter((rule) => rule.match !== email),
      );
      avatarService.invalidateSettings();
      displayInboxList();
    }
  });
}

/** Everything the "Why this badge?" window shows about one message. */
async function explain(id, deps) {
  const message = await browser.messages.get(id);
  const shown = await deps.mailService.getCorrespondent(message, "inboxList");
  const rules = await deps.settingsManager.getDomainOverrides();
  return {
    author: message.author,
    chosen: rules.some(
      (rule) => rule.mode === "url" && rule.match === shown.getEmail(),
    ),
    ...(await assess(message, shown, deps, true)),
  };
}
