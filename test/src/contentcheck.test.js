import { expect } from "chai";
import {
  fileProblem,
  linkProblem,
  linkProblems,
} from "../../src/ContentCheck.js";

describe("Link check", () => {
  it("flags a web address that goes elsewhere", () => {
    const found = linkProblem("www.paypal.com", "https://example.net/login");
    expect(found.goes).to.equal("example.net");
  });

  it("leaves honest and ordinary links alone", () => {
    for (const [text, href] of [
      ["Click here", "https://example.net"],
      ["bbc.co.uk", "https://www.bbc.co.uk/news"],
      ["https://example.com/a", "https://links.example.com/x"],
      ["report.pdf", "https://example.net/report.pdf"],
      ["jane@example.com", "mailto:jane@example.com"],
      ["Visit example.com today", "https://example.net"],
    ]) {
      expect(linkProblem(text, href)).to.equal(null);
    }
  });

  it("is not fooled by a shared ending", () => {
    expect(
      linkProblem("barclays.co.uk", "https://evil.co.uk").goes,
    ).to.equal("evil.co.uk");
  });

  it("finds links inside an email's page", () => {
    const html =
      '<a href="https://example.net"><b>www.paypal.com</b></a><a href="#x">y</a>';
    expect(linkProblems(html)).to.have.length(1);
  });
});

describe("Attachment check", () => {
  it("flags files that can run code", () => {
    for (const name of ["invoice.pdf.exe", "Setup.DMG", "form.html"]) {
      expect(fileProblem(name).file).to.equal(name);
    }
  });

  it("leaves ordinary files alone", () => {
    for (const name of ["photo.jpg", "report.pdf", "notes.zip", "exe"]) {
      expect(fileProblem(name)).to.equal(null);
    }
  });
});
