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
  "welcomeNextTitle",
  "welcomeNextImages",
  "welcomeNextTriangle",
  "welcomeNextTry",
  "welcomeNextSafety",
  "welcomeSettings",
  "welcomeHelp",
]) {
  element(id).textContent = message(id);
}

async function choose(mode, confirmation) {
  await settingsManager.setPrivacyMode(mode);
  await browser.runtime.sendMessage({ action: "refreshSettings" });
  await browser.runtime.sendMessage({ action: "displayInboxList" });
  element("welcomeDone").textContent = message(confirmation);
  element("next").hidden = false;
}

element("welcomeYes").addEventListener("click", () =>
  choose(PrivacyMode.OFF, "welcomeDoneYes"),
);
element("welcomeNo").addEventListener("click", () =>
  choose(PrivacyMode.STRICT, "welcomeDoneNo"),
);
element("welcomeSettings").addEventListener("click", () =>
  browser.runtime.openOptionsPage(),
);
element("welcomeHelp").addEventListener("click", () =>
  browser.windows.openDefaultBrowser(
    "https://github.com/tayvee-create/mailavatar-for-thunderbird",
  ),
);
