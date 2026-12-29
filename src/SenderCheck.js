/**
 * Did this message really come from the domain in its From line?
 *
 * The receiving mail server records its DMARC check in an
 * Authentication-Results header. A sender can write a header of the same name,
 * so only the one written by this account's own server counts: its name is the
 * one found at the top of most of the account's recent mail.
 *
 * Verdicts: "pass", "fail", or "none" when there is no answer to rely on.
 */

const SAMPLE_SIZE = 20;
const MIN_AGREEING = 5;
const RETRY_MS = 60 * 1000;
const OUTGOING = ["sent", "drafts", "outbox", "templates"];

/** Drops quoted strings and (comments), which may contain anything. */
function clean(header) {
  let text = header.replace(/"(?:\\.|[^"\\])*"/g, '""');
  let previous;
  do {
    previous = text;
    text = text.replace(/\([^()]*\)/g, " ");
  } while (text !== previous);
  return text.toLowerCase();
}

/**
 * The name of the server that wrote the header. Microsoft writes none, which
 * gives "".
 */
export function serverName(header) {
  const first = clean(header).split(";")[0].trim();
  return first.includes("=") ? "" : first.split(/\s+/)[0];
}

const sameDomain = (a, b) =>
  a === b || a.endsWith(`.${b}`) || b.endsWith(`.${a}`);

/**
 * @param {string[]} headers - Authentication-Results, top of message first.
 * @param {string|null} trusted - The account's own server name.
 * @param {string} fromDomain - Domain of the From address.
 */
export function verdictFrom(headers, trusted, fromDomain) {
  if (trusted === null || !fromDomain) {
    return "none";
  }
  for (const header of headers) {
    // The server's own headers are together at the top.
    if (serverName(header) !== trusted) {
      break;
    }
    const result = clean(header)
      .split(";")
      .map((part) => part.trim())
      .find((part) => /^dmarc\s*=/.test(part));
    if (!result) {
      continue;
    }
    const verdict = result.match(/^dmarc\s*=\s*([a-z]+)/)?.[1];
    const checked = result.match(/header\.from\s*=\s*([^\s;]+)/)?.[1];
    if (checked && !sameDomain(checked.split("@").pop(), fromDomain)) {
      return "none";
    }
    return verdict === "pass" || verdict === "fail" ? verdict : "none";
  }
  return "none";
}

/** The server name most of these messages start with, or null. */
export function trustedName(samples) {
  const counts = new Map();
  for (const headers of samples) {
    if (headers.length > 0) {
      const name = serverName(headers[0]);
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
  }
  const [name, count] = [...counts].sort((a, b) => b[1] - a[1])[0] ?? [null, 0];
  return count >= MIN_AGREEING && count > samples.length / 2 ? name : null;
}

export default class SenderCheck {
  constructor() {
    /** @type {Map<string, string>} account id -> server name */
    this.trusted = new Map();
    /** Rows are checked together: they share one sample per account. */
    this.sampling = new Map();
    /** @type {Map<string, number>} folder -> when it had too little mail */
    this.undecided = new Map();
    /** @type {Map<number, string>} message id -> verdict */
    this.verdicts = new Map();
  }

  async headersOf(id) {
    const full = await browser.messages.getFull(id);
    return full.headers?.["authentication-results"] ?? [];
  }

  async trustedFor(folder) {
    const account = folder?.accountId ?? "";
    if (this.trusted.has(account)) {
      return this.trusted.get(account);
    }
    const key = `${account}|${folder.id ?? folder.path}`;
    if (Date.now() - (this.undecided.get(key) ?? 0) < RETRY_MS) {
      return null;
    }
    if (!this.sampling.has(account)) {
      this.sampling.set(
        account,
        this.sample(folder)
          .then((name) => {
            // Too little mail to tell is not kept: another folder may show it.
            if (name === null) {
              this.undecided.set(key, Date.now());
            } else {
              this.trusted.set(account, name);
            }
            return name;
          })
          .finally(() => this.sampling.delete(account)),
      );
    }
    return this.sampling.get(account);
  }

  async sample(folder) {
    const page = await browser.messages.list(folder.id ?? folder);
    if (page.id) {
      await browser.messages.abortList(page.id);
    }
    const step = Math.max(1, Math.floor(page.messages.length / SAMPLE_SIZE));
    const chosen = page.messages
      .filter((_message, index) => index % step === 0)
      .slice(0, SAMPLE_SIZE);
    const samples = await Promise.all(
      chosen.map((message) => this.headersOf(message.id).catch(() => [])),
    );
    const name = trustedName(samples);
    console.info("Sender check: this account's server is", name);
    return name;
  }

  /**
   * @param {Object} message - Message header from the messages API.
   * @param {string} fromDomain - Domain of its From address.
   * @param {string} shownDomain - Domain of the sender whose picture is shown.
   * @returns {Promise<"pass"|"fail"|"none">}
   */
  async check(message, fromDomain, shownDomain) {
    try {
      let verdict = this.verdicts.get(message.id);
      if (verdict === undefined) {
        const trusted = await this.trustedFor(message.folder);
        verdict = verdictFrom(
          await this.headersOf(message.id),
          trusted,
          fromDomain,
        );
        if (trusted !== null) {
          if (this.verdicts.size > 5000) {
            this.verdicts.clear();
          }
          this.verdicts.set(message.id, verdict);
        }
      }
      // A pass for a forwarding service says nothing about who it names.
      return verdict === "pass" && !sameDomain(shownDomain, fromDomain)
        ? "none"
        : verdict;
    } catch (error) {
      console.warn("Sender check could not run", error);
      return "none";
    }
  }

  /** Whether the message is one the user wrote, which needs no check. */
  isOutgoing(message) {
    return OUTGOING.includes(message.folder?.type);
  }
}
