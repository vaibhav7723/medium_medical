import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome" });
try {
  for (let width of [390, 1440]) {
    const p = await b.newPage({ viewport: { width, height: 840 } }),
      url = "http://127.0.0.1:5173/";
    p.setDefaultTimeout(5000);
    p.on("pageerror", console.error);
    const click = (t) => p.getByText(t, { exact: true }).first().click();
    await p.goto(url + "upload/1");
    await click("Use synthetic prescription");
    await p.getByPlaceholder("Patient name").fill("Demo");
    await p.check("input[type=checkbox]");
    await click("Submit request");
    await click("Pharmacist Demo");
    await p.locator("summary").first().click();
    await p.locator("input[type=number]").first().fill("95");
    await p.locator("select").first().selectOption("Approved");
    await click("Customer Demo");
    await click("View product →");
    await click("Add to cart");
    await p.locator(".basket").click();
    await p.locator("select").first().selectOption("CARE10");
    await click("Checkout");
    await p.getByText("Place demo order").waitFor();
    await p.screenshot({
      path: "/tmp/a" + width + "checkout.jpg",
      fullPage: true,
    });
    await click("Place demo order");
    await p.waitForURL("**/track/*");
    await p.reload();
    await p.getByText("₹138", { exact: false }).first().waitFor();
    await click("Admin Demo");
    await click("Orders");
    await p.locator("summary").first().click();
    await p.locator("select").first().selectOption("Packed");
    await click("Customer Demo");
    await p.getByText(/138 · Packed/).waitFor();
    console.log("Passed", width);
  }
} finally {
  await b.close();
}
