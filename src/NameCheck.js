/**
 * Does the sender's display name claim to be someone the address is not?
 *
 * Deliberately narrow, because a warning that is often wrong gets ignored:
 * an address written into the name, a well-known organisation's name, or the
 * full name of someone in the address book. Everything stays on the computer.
 */
import ICAL from "../libs/ical.js";

/** Organisation as written in a name -> domains it sends from. */
const BRANDS = {
  paypal: ["paypal.com", "paypal.co.uk"],
  amazon: ["amazon.com", "amazon.co.uk"],
  apple: ["apple.com"],
  microsoft: ["microsoft.com"],
  google: ["google.com"],
  netflix: ["netflix.com"],
  ebay: ["ebay.com", "ebay.co.uk"],
  facebook: ["facebook.com", "facebookmail.com"],
  instagram: ["instagram.com"],
  yahoo: ["yahoo.com", "yahoo.co.uk"],
  hmrc: ["gov.uk"],
  dvla: ["gov.uk"],
  "royal mail": ["royalmail.com"],
  barclays: ["barclays.com", "barclays.co.uk"],
  hsbc: ["hsbc.com", "hsbc.co.uk"],
  "lloyds bank": ["lloydsbank.com", "lloydsbank.co.uk"],
  natwest: ["natwest.com"],
  santander: ["santander.com", "santander.co.uk"],
  nationwide: ["nationwide.co.uk"],
};

/** Words that may accompany an organisation's name and still mean it. */
const FILLER = new Set(
  ("account accounts alert alerts billing customer help id info notification " +
    "notifications no noreply reply payment payments secure security service " +
    "services support team uk the").split(" "),
);

/** Forwarding services rewrite the sender, so the name cannot be compared. */
const RELAYS = [
  "duck.com",
  "passmail.com",
  "passmail.net",
  "passinbox.com",
  "passfwd.com",
  "simplelogin.co",
  "anonaddy.com",
  "anonaddy.me",
  "addy.io",
];

const within = (domain, parent) =>
  domain === parent || domain.endsWith(`.${parent}`);

export function parseSender(author) {
  const match = /^(.*?)<([^<>]*)>\s*$/.exec(author ?? "");
  const name = match ? match[1].trim().replace(/^"(.*)"$/, "$1").trim() : "";
  const email = (match ? match[2] : (author ?? "")).trim().toLowerCase();
  return { name, email, domain: email.split("@")[1] ?? "" };
}

/** The organisation a name claims to be, or null. */
export function claimedBrand(name) {
  const words = name.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  const rest = words.filter((word) => !FILLER.has(word)).join(" ");
  return Object.hasOwn(BRANDS, rest) ? rest : null;
}

/** The part of the check that needs no address book. */
export function nameProblem({ name, domain }) {
  if (!name || !domain || RELAYS.some((relay) => within(domain, relay))) {
    return null;
  }
  const written = /[\w.+-]+@((?:[\w-]+\.)+[a-z]{2,})/i.exec(name);
  if (written) {
    const claimed = written[1].toLowerCase();
    if (!within(domain, claimed) && !within(claimed, domain)) {
      return { kind: "address", claimed: written[0] };
    }
  }
  const brand = claimedBrand(name);
  if (brand && !BRANDS[brand].some((own) => within(domain, own))) {
    return { kind: "brand", claimed: name };
  }
  return null;
}

export default class NameCheck {
  constructor() {
    this.results = new Map();
  }

  clear() {
    this.results.clear();
  }

  /** @returns {Promise<{kind: string, claimed: string}|null>} */
  async check(author) {
    if (!this.results.has(author)) {
      if (this.results.size > 2000) {
        this.results.clear();
      }
      const sender = parseSender(author);
      this.results.set(
        author,
        nameProblem(sender) ?? (await this.contactProblem(sender)),
      );
    }
    return this.results.get(author);
  }

  async contactProblem({ name, email, domain }) {
    // One word ("John") is too common to accuse anyone over.
    if (!/\S\s+\S/.test(name) || RELAYS.some((r) => within(domain, r))) {
      return null;
    }
    try {
      const wanted = name.toLowerCase();
      const addresses = [];
      for (const contact of await messenger.contacts.quickSearch(name)) {
        const card = ICAL.parse(contact.properties.vCard)[1];
        const values = (key) =>
          card.filter((entry) => entry[0] === key).map((entry) => entry[3]);
        if (values("fn").some((fn) => String(fn).toLowerCase() === wanted)) {
          addresses.push(...values("email").map((a) => String(a).toLowerCase()));
        }
      }
      return addresses.length > 0 && !addresses.includes(email)
        ? { kind: "contact", claimed: name }
        : null;
    } catch (error) {
      console.warn("Name check could not read the address book", error);
      return null;
    }
  }
}
