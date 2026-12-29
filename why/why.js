const text = (key, ...values) => browser.i18n.getMessage(key, values);
const element = (id) => document.getElementById(id);

element("title").textContent = text("whyTitle");
element("reminder").textContent = text("disclaimerDuty");
element("close").textContent = text("whyClose");
element("close").addEventListener("click", () => window.close());

const id = Number(new URLSearchParams(location.search).get("id"));
const { author, verdict, name, content, chosen } = await browser.runtime.sendMessage({
  action: "explain",
  id,
});

element("sender").textContent = author;

let badge = chosen ? "whyChosen" : "whyPicture";
if (verdict === "fail") {
  badge = "whyRed";
} else if (name || content.length > 0) {
  badge = "whyAmber";
} else if (verdict === "none") {
  badge = "whyInitials";
}
element("badge").textContent = text(badge);

const verdictKey = {
  pass: "whyPass",
  fail: "whyFail",
  none: "whyNone",
  off: "whyOff",
  own: "whyOwn",
}[verdict];
const nameKey = name
  ? { address: "whyNameAddress", brand: "whyNameBrand", contact: "whyNameContact" }[
      name.kind
    ]
  : "whyNameFine";
for (const line of [
  text(verdictKey),
  verdict === "own" ? "" : text(nameKey, name?.claimed ?? ""),
  ...content.map((found) =>
    found.kind === "link"
      ? text("whyLink", found.shown, found.goes)
      : text("whyFile", found.file),
  ),
]) {
  if (line) {
    const item = document.createElement("li");
    item.textContent = line;
    element("reasons").append(item);
  }
}
