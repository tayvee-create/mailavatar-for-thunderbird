import { expect } from "chai";
import SenderCheck from "../../src/SenderCheck.js";

describe("Sender check on many rows", () => {
  it("samples once and reads each message once", async () => {
    let reads = 0;
    let lists = 0;
    globalThis.browser = {
      messages: {
        getFull: async () => {
          reads++;
          return {
            headers: {
              "authentication-results": [
                "mx.a.net; dmarc=pass header.from=bank.com",
              ],
            },
          };
        },
        list: async () => {
          lists++;
          return {
            id: null,
            messages: [1, 2, 3, 4, 5, 6].map((id) => ({ id })),
          };
        },
      },
    };
    const check = new SenderCheck();
    const folder = { id: "f", accountId: "a", type: "inbox" };
    const all = () =>
      Promise.all(
        [1, 2, 3, 4, 5, 6].map((id) =>
          check.check({ id, folder }, "bank.com", "bank.com"),
        ),
      );
    const first = await all();
    await all();
    expect(first).to.deep.equal(Array(6).fill("pass"));
    expect(lists).to.equal(1);
    // Six to sample and six to check.
    expect(reads).to.equal(12);
  });
});
