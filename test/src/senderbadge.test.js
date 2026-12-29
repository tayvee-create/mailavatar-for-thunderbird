import { expect } from "chai";
import { Scope } from "../../providers/Provider.js";
import Author from "../../src/Author.js";
import { domainLookups } from "../../src/DomainLookups.js";
import ProfilePictureFetcher from "../../src/ProfilePictureFetcher.js";

const HOUR = 3600 * 1000;

function setup(fetch) {
  const store = {};
  globalThis.browser = {
    storage: {
      local: {
        get: async (key) => (key in store ? { [key]: store[key] } : {}),
        set: async (items) => Object.assign(store, items),
        remove: async (key) => delete store[key],
      },
    },
  };
  globalThis.messenger = { contacts: { quickSearch: async () => [] } };
  const fetcherFor = async (address) => {
    const fetcher = new ProfilePictureFetcher(
      { fetch },
      await Author.fromAuthor(address),
      "duckduckgo",
      false,
      {
        providers: [
          { id: "gravatar", enabled: true },
          { id: "duckduckgo", enabled: true },
        ],
        refreshFoundMs: HOUR,
        refreshNotFoundMs: HOUR,
      },
    );
    fetcher.providerInstances.set("gravatar", {
      name: "Gravatar",
      scope: Scope.EMAIL,
      getUrl: async () => "https://gravatar/x",
    });
    fetcher.providerInstances.set("duckduckgo", {
      name: "duckduckgo",
      scope: Scope.DOMAIN,
      getUrl: async () => "https://ddg/x",
    });
    return fetcher;
  };
  return { store, fetcherFor };
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 50));
const offline = async () => {
  throw new TypeError("NetworkError");
};
const answer = (status) => async () => new Response("", { status });
const picture = async () =>
  new Response("me", { headers: { "content-type": "image/png" } });
const misses = (store) =>
  Object.values(store).filter((v) => String(v).includes("notFound")).length;

describe("MailAvatar fixes", () => {
  beforeEach(() => domainLookups.clear());

  for (const address of ["bob@x.org", "bob@gmail.com"]) {
    it(`does not record a miss while offline (${address})`, async () => {
      const { store, fetcherFor } = setup(offline);
      await (await fetcherFor(address)).getAvatarBlob();
      await flush();
      expect(misses(store)).to.equal(0);
    });

    it(`does not record a miss when a service is down (${address})`, async () => {
      const { store, fetcherFor } = setup(answer(503));
      await (await fetcherFor(address)).getAvatarBlob();
      await flush();
      expect(misses(store)).to.equal(0);
    });

    it(`still records a real miss (${address})`, async () => {
      const { store, fetcherFor } = setup(answer(404));
      await (await fetcherFor(address)).getAvatarBlob();
      await flush();
      expect(misses(store) > 0).to.equal(true);
    });
  }

  it("keeps an out-of-date picture while offline", async () => {
    const { store, fetcherFor } = setup(offline);
    store["FILE_ICON_x.org.ico"] = new TextEncoder().encode("old").buffer;
    store["ICON_x.org"] = JSON.stringify({
      path: "ICON_x.org.ico",
      type: "image/png",
      ts: 1,
      source: "duckduckgo",
    });
    const blob = await (await fetcherFor("bob@x.org")).getAvatarBlob();
    expect(await blob.text()).to.equal("old");
  });

  it("does not file a person's Gravatar under their domain", async () => {
    const { store, fetcherFor } = setup(picture);
    await (await fetcherFor("bob@x.org")).getAvatarBlob();
    await flush();
    expect("ICON_bob@x.org" in store).to.equal(true);
    expect("ICON_x.org" in store).to.equal(false);
  });
});
