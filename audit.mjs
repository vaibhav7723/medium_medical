import { chromium } from "playwright";
let b = await chromium.launch({ channel: "chrome" }),
  p = await b.newPage({ reducedMotion: "reduce" }),
  url = "http://127.0.0.1:5173/";
p.on("pageerror", (e) => console.log(e.message));
p.setDefaultTimeout(5000);
for (let width of [390, 1440, 768, 320]) {
  await p.setViewportSize({ width, height: 900 });
  for (let path of [
    "",
    ...([390, 1440].includes(width)
      ? "products product/1 cart login account contact offers track upload admin pharmacist about health wishlist register".split(
          " ",
        )
      : []),
  ]) {
    if (p.url() === "about:blank") await p.goto(url);
    else
      await p.evaluate((path) => {
        history.pushState({}, "", "/" + path);
        dispatchEvent(new PopStateEvent("popstate"));
      }, path);
    await p.waitForSelector("h2:visible,h1:visible");
    await p.waitForTimeout(100);
    if (
      await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)
    )
      console.log("overflow", width, path);
    if (!path || ["admin", "products", "upload", "account"].includes(path))
      await p.screenshot({
        path: "/tmp/a" + width + path + ".jpg",
        fullPage: true,
      });
  }
}
await b.close();
