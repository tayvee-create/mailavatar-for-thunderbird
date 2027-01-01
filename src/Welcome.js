/** Opens the first-run question, once. Nothing goes online until it is answered. */
export async function showWelcomeOnce(settingsManager) {
  if (await settingsManager.getSetting("welcomeShown")) {
    return;
  }
  try {
    await browser.tabs.create({ url: "welcome/welcome.html" });
    await settingsManager.setSetting("welcomeShown", true);
  } catch (error) {
    // No mail window yet: ask again next start.
    console.warn("Could not open the welcome page", error);
  }
}
