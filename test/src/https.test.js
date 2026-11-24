import { expect } from "chai";
import FaviconWebpageProvider from "../../providers/FaviconWebpage.js";
import { sanitizeOverrides } from "../../src/DomainOverrides.js";

/** A provider whose sender page links the given icon href. */
function favicon(href) {
  const wdow = {
    fetch: async () => ({
      text: async () => `<link rel="icon" href="${href}">`,
    }),
  };
  const provider = new FaviconWebpageProvider(wdow);
  return provider.getUrl({ getDomain: () => "x.org" });
}

describe("FaviconWebpageProvider", () => {
  it("resolves a relative icon on the https page", async () => {
    expect(await favicon("/favicon.ico")).to.equal("https://x.org/favicon.ico");
  });

  it("resolves a protocol-relative icon over https", async () => {
    expect(await favicon("//cdn.x.org/i.png")).to.equal(
      "https://cdn.x.org/i.png",
    );
  });

  it("upgrades an http:// icon to https", async () => {
    expect(await favicon("http://x.org/i.png")).to.equal("https://x.org/i.png");
  });

  it("refuses any other scheme", async () => {
    expect(await favicon("ftp://x.org/i.png")).to.equal(false);
    expect(await favicon("file:///etc/passwd")).to.equal(false);
  });
});

describe("sanitizeOverrides", () => {
  const url = (value) =>
    sanitizeOverrides([{ match: "x.org", mode: "url", url: value }]);

  it("keeps https and data image URLs", () => {
    expect(url("https://x.org/i.png")).to.have.length(1);
    expect(url("data:image/png;base64,AA==")).to.have.length(1);
  });

  it("drops plain http URLs", () => {
    expect(url("http://x.org/i.png")).to.deep.equal([]);
  });
});
