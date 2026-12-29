import { expect } from "chai";
import NameCheck, {
  nameProblem,
  parseSender,
} from "../../src/NameCheck.js";

const kind = (author) => nameProblem(parseSender(author))?.kind ?? null;

describe("Name check", () => {
  it("flags a different address written in the name", () => {
    expect(kind('"service@paypal.com" <a@evil.example>')).to.equal("address");
  });

  it("flags an organisation's name from another domain", () => {
    for (const author of [
      "PayPal Security <a@evil.example>",
      "Amazon <x@amazon-billing.example>",
      "HMRC <a@hmrc-refunds.example>",
    ]) {
      expect(kind(author)).to.equal("brand");
    }
  });

  it("leaves genuine and unrelated senders alone", () => {
    for (const author of [
      "Yahoo <no-reply@cc.yahoo.com>",
      "PayPal <service@paypal.co.uk>",
      "The Apple Shop <hello@apples.example>",
      "Garmin <alerts@account.garmin.com>",
      "John Smith <j@example.org>",
      "PayPal <a_at_paypal.com@duck.com>",
      "a@evil.example",
    ]) {
      expect(kind(author)).to.equal(null);
    }
  });

  it("flags a contact's full name on an unknown address", async () => {
    globalThis.messenger = {
      contacts: {
        quickSearch: async () => [
          {
            properties: {
              vCard:
                "BEGIN:VCARD\r\nVERSION:4.0\r\nFN:Jane Doe\r\nEMAIL:jane@home.example\r\nEND:VCARD\r\n",
            },
          },
        ],
      },
    };
    const check = new NameCheck();
    const other = await check.check("Jane Doe <jane@evil.example>");
    expect(other.kind).to.equal("contact");
    expect(await check.check("Jane Doe <jane@home.example>")).to.equal(null);
    expect(await check.check("Jane <jane@evil.example>")).to.equal(null);
  });
});
