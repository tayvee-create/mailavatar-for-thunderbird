import Author from "./Author.js";
import { parseSender } from "./NameCheck.js";

/** A warning triangle, drawn as PNG because SVG is refused downstream. */
export function warningPicture() {
  const colour = "#c62828";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 144;
  const context = canvas.getContext("2d");
  context.fillStyle = colour;
  context.fillRect(0, 0, 144, 144);
  context.fillStyle = "#fff";
  context.beginPath();
  context.moveTo(72, 17);
  context.lineTo(122, 103);
  context.lineTo(22, 103);
  context.fill();
  context.fillStyle = colour;
  context.fillRect(66, 45, 12, 32);
  context.fillRect(66, 85, 12, 11);
  return canvas.toDataURL("image/png");
}

/**
 * What the checks found for one message.
 * @param {boolean} opened - Also look at links and attachments, which is only
 *   done for an email the user has opened.
 * @returns {Promise<{verdict: string, name: Object|null, content: Array}>}
 *   verdict is "pass", "fail", "none", "off" or "own"; name is a name/address
 *   mismatch; content lists risky links and attachments.
 */
export async function assess(
  message,
  shown,
  { senderCheck, nameCheck, contentCheck, settingsManager },
  opened = false,
) {
  if (senderCheck.isOutgoing(message)) {
    return { verdict: "own", name: null, content: [] };
  }
  const name = (await settingsManager.getSetting("nameWarnings"))
    ? await nameCheck.check(message.author)
    : null;
  const content =
    opened && (await settingsManager.getSetting("contentWarnings"))
      ? await contentCheck.check(message)
      : [];
  if (!(await settingsManager.getSetting("honestLogos"))) {
    return { verdict: "off", name, content };
  }
  const from = await Author.fromAuthor(message.author);
  const verdict = await senderCheck.check(
    message,
    (from.getDomain() || parseSender(message.author).domain).toLowerCase(),
    shown.getDomain().toLowerCase(),
  );
  return { verdict, name, content };
}

/**
 * Applies the checks to a picture already chosen for a message.
 * @param {Object} message - Message header from the messages API.
 * @param {Object} shown - The Author whose picture was chosen.
 * @returns {Promise<Object|null>} What to show instead, or null to keep it.
 */
export async function withheld(message, shown, deps, opened = false) {
  const { verdict, name, content } = await assess(message, shown, deps, opened);
  let state = verdict;
  let value;
  if (verdict === "fail") {
    value = { value: warningPicture() };
  } else if (name || content.length > 0) {
    state = name ? "name" : "content";
    value = { value: warningPicture() };
  } else if (verdict === "none") {
    value = await deps.avatarService.buildInitials(shown);
  } else {
    return null;
  }
  // The state is part of the identifier so that a picture already drawn for
  // this address is replaced, not kept.
  return { ...value, identifier: `${shown.getEmail()}|${state}` };
}

/**
 * What to show beside an opened message.
 * @returns {Promise<Object>} { address: picture or initials }
 */
export async function headerBadge(message, deps) {
  const badge = await deps.mailService.getUrl(message, "messageHeader");
  const shown = await deps.mailService.getCorrespondent(
    message,
    "messageHeader",
  );
  const instead = await withheld(message, shown, deps, true);
  return instead ? { [shown.getEmail()]: instead } : badge;
}
