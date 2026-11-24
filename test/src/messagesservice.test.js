import { expect } from "chai";
import Author from "../../src/Author.js";
import MessagesService from "../../src/MessagesService.js";

/**
 * Builds a MessagesService whose headerApi serves `passes` in turn: each
 * entry is the rendered rows for one pass and what installEventListeners
 * answers after it. The last pass's listener never resolves, which ends the
 * loop the way a real, quiet inbox list would.
 */
function setup(
  passes,
  getAvatar = async (author) => `data:${author.getEmail()}`,
) {
  const calls = { paint: [], listen: [], visibleAt: [], order: [] };
  let pass = 0;
  globalThis.browser = {
    tabs: { query: async () => [{ id: 7 }] },
    // One page holding every message of every pass: the listed view.
    mailTabs: {
      getListedMessages: async () => ({
        id: null,
        messages: passes.flatMap(({ rows }) => rows),
      }),
    },
    headerApi: {
      setAvatarStyle: async () => ({ status: "success" }),
      getRenderedMessageIds: async () => {
        calls.visibleAt.push(Date.now());
        return passes[pass].rows.map(({ id }) => id);
      },
      paintRowAvatars: async (_tabId, json) => {
        calls.paint.push(JSON.parse(json));
        calls.order.push("paint");
        return { status: "success" };
      },
      installEventListeners: (_tabId, keysJSON) => {
        calls.listen.push(keysJSON);
        calls.order.push("listen");
        const answer = passes[pass].listener;
        pass++;
        return answer ? Promise.resolve(answer) : new Promise(() => {});
      },
    },
  };
  const mailService = {
    getCorrespondent: async (message) => Author.fromAuthor(message.author),
  };
  const avatarService = {
    getAppearance: async () => ({ shape: "circle" }),
    getAvatar,
    buildInitials: async () => ({ value: "XX" }),
  };
  return { service: new MessagesService(mailService, avatarService), calls };
}

/** A rendered row's message; `key` is its id, as a string like paint keys. */
const row = (_index, key, author) => ({ id: Number(key), author });

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Lets a pass's lookups, paint batching and awaits run to the listener. */
const settle = () => wait(150);

describe("MessagesService.displayInboxList", () => {
  it("keys painted avatars by message, not by row index", async () => {
    const { service, calls } = setup([
      { rows: [row(3, "10", "a@x.org"), row(4, "11", "b@y.org")] },
    ]);
    service.displayInboxList(null);
    await settle();

    expect(calls.paint).to.have.length(1);
    expect(Object.keys(calls.paint[0])).to.have.members(["10", "11"]);
    expect(calls.paint[0]["10"].value).to.equal("data:a@x.org");
  });

  it("hands the resolved messages to the listener", async () => {
    const { service, calls } = setup([
      { rows: [row(0, "1", "a@x.org"), row(1, "2", "b@y.org")] },
    ]);
    service.displayInboxList(null);
    await settle();

    expect(JSON.parse(calls.listen[0]).map(String)).to.have.members(["1", "2"]);
  });

  it("starts the next pass at once when rows went stale", async () => {
    const { service, calls } = setup([
      { rows: [row(0, "1", "a@x.org")], listener: "stale" },
      { rows: [row(40, "41", "c@z.org")] },
    ]);
    service.displayInboxList(null);
    await settle();

    expect(calls.visibleAt).to.have.length(2);
    // Well under WAIT_TIME_MS: the throttle is not waited out.
    expect(calls.visibleAt[1] - calls.visibleAt[0]).to.be.below(
      service.WAIT_TIME_MS,
    );
    expect(Object.keys(calls.paint[1])).to.deep.equal(["41"]);
  });

  it("still throttles passes started by an ordinary event", async () => {
    const { service, calls } = setup([
      { rows: [row(0, "1", "a@x.org")], listener: "click" },
      { rows: [row(0, "1", "a@x.org")] },
    ]);
    service.displayInboxList(null);
    await settle();

    expect(calls.visibleAt).to.have.length(1);
    // It runs once the throttle has passed. Waited for here so it does not
    // run during the next test, against that test's mocks.
    await wait(service.WAIT_TIME_MS);
    expect(calls.visibleAt).to.have.length(2);
  });

  it("paints a row as soon as it resolves, not after the slowest", async () => {
    const { service, calls } = setup(
      [{ rows: [row(0, "1", "fast@x.org"), row(1, "2", "slow@y.org")] }],
      async (author) => {
        if (author.getEmail() === "slow@y.org") {
          await wait(80);
        }
        return `data:${author.getEmail()}`;
      },
    );
    service.displayInboxList(null);
    await settle();

    // Each row is painted once, with its final value.
    expect(calls.paint.map((payload) => Object.keys(payload))).to.deep.equal([
      ["1"],
      ["2"],
    ]);
  });

  it("paints rows that settle together in one call", async () => {
    const { service, calls } = setup([
      {
        rows: [
          row(0, "1", "a@x.org"),
          row(1, "2", "b@y.org"),
          row(2, "3", "c@z.org"),
        ],
      },
    ]);
    service.displayInboxList(null);
    await settle();

    expect(calls.paint).to.have.length(1);
  });

  it("re-arms the listener without waiting for a slow lookup", async () => {
    let release;
    const { service, calls } = setup(
      [{ rows: [row(0, "1", "fast@x.org"), row(1, "2", "slow@y.org")] }],
      (author) =>
        author.getEmail() === "slow@y.org"
          ? new Promise((resolve) => {
              release = resolve;
            })
          : Promise.resolve(null),
    );
    service.displayInboxList(null);
    await settle();

    // Listening while the slow row is still pending, so a scroll is heard.
    expect(calls.listen).to.have.length(1);
    expect(calls.paint.map((payload) => Object.keys(payload))).to.deep.equal([
      ["1"],
    ]);

    release(null);
    await settle();
    // No picture found: initials, still painted once per row.
    expect(calls.paint[1]["2"].value).to.equal("XX");
  });

  it("still paints a lookup that settles after the next pass began", async () => {
    let release;
    const { service, calls } = setup(
      [
        { rows: [row(0, "1", "slow@y.org")], listener: "stale" },
        { rows: [row(40, "41", "c@z.org")] },
      ],
      (author) =>
        author.getEmail() === "slow@y.org"
          ? new Promise((resolve) => {
              release = resolve;
            })
          : Promise.resolve(`data:${author.getEmail()}`),
    );
    service.displayInboxList(null);
    await settle();
    expect(calls.visibleAt).to.have.length(2);

    release("data:slow@y.org");
    await settle();
    const painted = Object.assign({}, ...calls.paint);
    expect(painted["1"].value).to.equal("data:slow@y.org");
    expect(painted["41"].value).to.equal("data:c@z.org");
  });
});

describe("MessagesService.getListedMessages", () => {
  /** Listed view of `pages`, recording which list calls were made. */
  function listing(pages) {
    const calls = [];
    globalThis.browser = {
      mailTabs: {
        getListedMessages: async () => {
          calls.push("list");
          return pages[0];
        },
      },
      messages: {
        continueList: async (id) => {
          calls.push("continue");
          return pages[pages.findIndex((page) => page.id === id) + 1];
        },
        abortList: async () => {
          calls.push("abort");
        },
      },
    };
    return { service: new MessagesService({}, {}), calls };
  }

  const msg = (id) => ({ id, author: `${id}@x.org` });

  it("stops paging once every rendered message is found", async () => {
    const { service, calls } = listing([
      { id: "l", messages: [msg(1), msg(2)] },
      { id: "l2", messages: [msg(3), msg(4)] },
      { id: null, messages: [msg(5)] },
    ]);
    const found = await service.getListedMessages(7, [3, 1]);

    expect(found.map(({ id }) => id)).to.deep.equal([3, 1]);
    expect(calls).to.deep.equal(["list", "continue", "abort"]);
  });

  it("does not list again for messages already seen", async () => {
    const { service, calls } = listing([
      { id: null, messages: [msg(1), msg(2)] },
    ]);
    await service.getListedMessages(7, [1]);
    await service.getListedMessages(7, [2, 1]);

    expect(calls).to.deep.equal(["list"]);
  });

  it("skips ids the listed view no longer has", async () => {
    const { service } = listing([{ id: null, messages: [msg(1)] }]);
    const found = await service.getListedMessages(7, [1, 9]);

    expect(found.map(({ id }) => id)).to.deep.equal([1]);
  });
});
