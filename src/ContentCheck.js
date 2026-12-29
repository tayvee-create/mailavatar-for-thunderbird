/**
 * Looks at the opened email for a link that reads as one website and goes to
 * another, and for attachments that can run code. It reads on this computer
 * only: no link is visited and no file is opened.
 */

/** A whole link text that is a web address, and the host within it. */
const ADDRESS = /^(https?:\/\/)?((?:[a-z0-9-]+\.)+([a-z]{2,}))(?::\d+)?(?:[/?#]\S*)?$/i;

/** Endings taken as a website without "http" or "www" ("report.pdf" is not). */
const ENDINGS = new Set(
  "com org net uk io gov edu co de fr es it nl eu info app example".split(" "),
);

const RISKY = new Set(
  (
    "exe scr com bat cmd msi js jse vbs vbe wsf hta jar ps1 lnk iso img " +
    "app command pkg dmg sh docm xlsm pptm htm html"
  ).split(" "),
);

/** The part of a host that someone had to register: "bbc.co.uk". */
export function registered(host) {
  const labels = host.toLowerCase().replace(/\.$/, "").split(".");
  const twoPart =
    labels.at(-1)?.length === 2 &&
    ["co", "com", "org", "gov", "ac", "net"].includes(labels.at(-2));
  return labels.slice(twoPart ? -3 : -2).join(".");
}

/** @returns {{kind: "link", shown: string, goes: string}|null} */
export function linkProblem(text, href) {
  const match = ADDRESS.exec(text.trim());
  if (!match) {
    return null;
  }
  const [, scheme, host, ending] = match;
  if (!scheme && !/^www\./i.test(host) && !ENDINGS.has(ending.toLowerCase())) {
    return null;
  }
  let target;
  try {
    target = new URL(href);
  } catch (_error) {
    return null;
  }
  if (!["http:", "https:"].includes(target.protocol)) {
    return null;
  }
  return registered(host) === registered(target.hostname)
    ? null
    : { kind: "link", shown: host, goes: target.hostname };
}

export function linkProblems(html) {
  const page = new DOMParser().parseFromString(html, "text/html");
  return [...page.querySelectorAll("a[href], area[href]")]
    .map((a) => linkProblem(a.textContent, a.getAttribute("href")))
    .filter(Boolean);
}

/** @returns {{kind: "file", file: string}|null} */
export function fileProblem(name) {
  const ending = name.trim().replace(/\.+$/, "").split(".").pop().toLowerCase();
  // U+202E writes the rest backwards, to disguise the real ending.
  return (name.includes(".") && RISKY.has(ending)) || name.includes("\u202e")
    ? { kind: "file", file: name }
    : null;
}

function htmlOf(part) {
  const own = part.contentType?.startsWith("text/html") && !part.name;
  return (own ? (part.body ?? "") : "") + (part.parts ?? []).map(htmlOf).join("");
}

export default class ContentCheck {
  /** @returns {Promise<Array<Object>>} Problems found, at most five. */
  async check(message) {
    const found = [];
    try {
      const attachments = await browser.messages.listAttachments(message.id);
      found.push(...attachments.map((a) => fileProblem(a.name)).filter(Boolean));
      const full = await browser.messages.getFull(message.id);
      found.push(...linkProblems(htmlOf(full)));
    } catch (error) {
      console.warn("Content check could not run", error);
    }
    return found.slice(0, 5);
  }
}
