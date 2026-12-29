import SettingsManager from "../settings/SettingsManager.js";
import CacheStorage from "../src/CacheStorage.js";

/** Sharp at 3x for the largest badge drawn (48 CSS pixels). */
const SIZE = 144;

const settingsManager = new SettingsManager(new CacheStorage());
const email = new URLSearchParams(location.search).get("email");
const element = (id) => document.getElementById(id);
const message = (key) => browser.i18n.getMessage(key);

element("title").textContent = message("chooseTitle");
element("email").textContent = email;
element("help").textContent = message("chooseHelp");
element("cancel").textContent = message("chooseCancel");
element("cancel").addEventListener("click", () => window.close());

/** Crops the middle square of an image file and returns it as a small PNG. */
async function toSquarePng(file) {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  canvas
    .getContext("2d")
    .drawImage(
      bitmap,
      (bitmap.width - side) / 2,
      (bitmap.height - side) / 2,
      side,
      side,
      0,
      0,
      SIZE,
      SIZE,
    );
  return canvas.toDataURL("image/png");
}

element("file").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file || !email) {
    return;
  }
  try {
    const url = await toSquarePng(file);
    const rules = await settingsManager.getDomainOverrides();
    await settingsManager.setDomainOverrides([
      ...rules.filter((rule) => rule.match !== email),
      { match: email, mode: "url", url },
    ]);
    await browser.runtime.sendMessage({ action: "refreshSettings" });
    await browser.runtime.sendMessage({ action: "displayInboxList" });
    window.close();
  } catch (error) {
    console.error("Could not use that picture", error);
    element("error").textContent = message("chooseError");
    element("error").hidden = false;
  }
});
