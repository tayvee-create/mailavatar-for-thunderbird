import { expect } from "chai";
import SettingsManager from "../../settings/SettingsManager.js";

describe("Permission to go online", () => {
  let store;
  let settings;
  beforeEach(() => {
    store = new Map();
    settings = new SettingsManager({
      getProperty: async (key) => store.get(key) ?? null,
      setProperty: async (key, value) => store.set(key, value),
    });
  });

  it("is offline on a new install", async () => {
    expect(await settings.getPrivacyMode()).to.equal("strict");
  });

  it("stays offline after an upgrade from a version that never asked", async () => {
    store.set("SETTINGS_privacyMode", "off");
    expect(await settings.getPrivacyMode()).to.equal("strict");
  });

  it("goes online once the user chooses to", async () => {
    await settings.setPrivacyMode("off");
    expect(await settings.getPrivacyMode()).to.equal("off");
  });

  it("can be withdrawn", async () => {
    await settings.setPrivacyMode("balanced");
    await settings.setPrivacyMode("strict");
    expect(await settings.getPrivacyMode()).to.equal("strict");
    expect(store.get("SETTINGS_onlineConsent")).to.equal(false);
  });
});
