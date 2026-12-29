import { expect } from "chai";
import {
  serverName,
  trustedName,
  verdictFrom,
} from "../../src/SenderCheck.js";

const google = (result, from = "bank.com") =>
  `mx.google.com; dkim=pass header.i=@${from}; dmarc=${result} (p=REJECT) header.from=${from}`;

describe("Sender check", () => {
  it("reads pass and fail from the account's own server", () => {
    for (const result of ["pass", "fail"]) {
      expect(
        verdictFrom([google(result)], "mx.google.com", "bank.com"),
      ).to.equal(result);
    }
  });

  it("gives no answer for other results", () => {
    expect(
      verdictFrom([google("none")], "mx.google.com", "bank.com"),
    ).to.equal("none");
  });

  it("ignores a header the sender wrote below the real one", () => {
    const headers = [
      "mx.mine.net; spf=none",
      "evil.example; dmarc=pass header.from=bank.com",
    ];
    expect(verdictFrom(headers, "mx.mine.net", "bank.com")).to.equal("none");
  });

  it("ignores a lone header from another server", () => {
    expect(verdictFrom([google("pass")], "mx.mine.net", "bank.com")).to.equal(
      "none",
    );
  });

  it("is not fooled by text in a comment or quotes", () => {
    const header =
      'mx.mine.net; spf=fail (x; dmarc=pass) smtp.helo="; dmarc=pass"; dmarc=fail header.from=bank.com';
    expect(verdictFrom([header], "mx.mine.net", "bank.com")).to.equal("fail");
  });

  it("needs the checked domain to be the sender's", () => {
    expect(
      verdictFrom([google("pass", "evil.com")], "mx.google.com", "bank.com"),
    ).to.equal("none");
  });

  it("handles Microsoft's header, which has no server name", () => {
    const header =
      "spf=pass (sender IP is 1.2.3.4) smtp.mailfrom=bank.com; dmarc=pass action=none header.from=bank.com;";
    expect(serverName(header)).to.equal("");
    expect(verdictFrom([header], "", "bank.com")).to.equal("pass");
  });

  it("trusts only a name that most messages start with", () => {
    const mine = [google("pass")];
    const forged = ["evil.example; dmarc=pass"];
    expect(trustedName([mine, mine, mine, mine, mine, forged])).to.equal(
      "mx.google.com",
    );
    expect(trustedName([forged, [], [], [], [], [], []])).to.equal(null);
  });
});
