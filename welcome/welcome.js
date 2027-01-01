import SettingsManager from "../settings/SettingsManager.js";
import { PrivacyMode } from "../providers/registry.js";
import CacheStorage from "../src/CacheStorage.js";

const settingsManager = new SettingsManager(new CacheStorage());
const element = (id) => document.getElementById(id);
const message = (key) => browser.i18n.getMessage(key);

for (const id of [
  "welcomeTitle",
  "welcomeIntro",
  "welcomeSendsDomain",
  "welcomeSendsHash",
  "welcomeSendsLogo",
  "welcomeNever",
  "welcomeOffline",
  "welcomeYes",
  "welcomeNo",
]) {
  element(id).textContent = message(id);
}

async function choose(mode, confirmation) {
  await settingsManager.setPrivacyMode(mode);
  await browser.runtime.sendMessage({ action: "refreshSettings" });
  await browser.runtime.sendMessage({ action: "displayInboxList" });
  element("welcomeDone").textContent = message(confirmation);
}

element("welcomeYes").addEventListener("click", () =>
  choose(PrivacyMode.OFF, "welcomeDoneYes"),
);
element("welcomeNo").addEventListener("click", () =>
  choose(PrivacyMode.STRICT, "welcomeDoneNo"),
);
