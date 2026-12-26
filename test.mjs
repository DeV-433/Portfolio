import { preview } from "vite";
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const storedActivity = JSON.parse(readFileSync("./activity.json", "utf8"));
const server = await preview({ preview: { host: "127.0.0.1", port: 4201 } });
try {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  });
  const p = await b.newPage({ reducedMotion: "reduce" });
  p.setDefaultTimeout(4000);
  await p.route("**/api/activity", (route) =>
    route.fulfill({ json: storedActivity }),
  );
  p.on("pageerror", (e) => {
    console.error(e);
    process.exitCode = 1;
  });
  p.on("response", (r) => {
    if (r.status() >= 400) console.error(r.url());
  });
  await p.goto(server.resolvedUrls.local[0]);
  await p.waitForSelector("h1");
  assert.equal(await p.locator(".welcome").count(), 0);
  await p.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
    [412, 915],
    [650, 375],
    [667, 375],
    [768, 1024],
    [320, 568],
    [320, 480],
    [844, 390],
    [1280, 720],
    [1920, 1080],
    [1024, 768],
  ]) {
    await p.setViewportSize({ width, height });
    assert.equal(
      await p.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
      true,
    );
    const switchBounds = await p.locator(".mode").boundingBox();
    const themeBounds = await p.locator(".theme").boundingBox();
    if (width > 1020) {
      const nav = await p.locator("nav").boundingBox();
      assert.ok(Math.abs(nav.x + nav.width / 2 - width / 2) < 1);
    } else {
      await p.click(".menu");
      assert.ok(
        await p
          .locator("nav")
          .evaluate((el) => el.scrollWidth <= el.clientWidth),
      );
      const page = p.locator(".page-content");
      const glass = await page.evaluate((el) => {
        const { filter, opacity } = getComputedStyle(el);
        return { inert: el.inert, filter, opacity: Number(opacity) };
      });
      assert.ok(glass.inert && glass.opacity > 0);
      assert.ok(
        parseFloat(glass.filter.match(/blur\(([\d.]+)px\)/)?.[1]) >= 36,
      );
      assert.equal(
        await p.locator("nav").evaluate((el) => getComputedStyle(el).filter),
        "none",
      );
      await p.keyboard.press("Escape");
      assert.ok(
        await page.evaluate(
          (el) => !el.inert && getComputedStyle(el).filter === "none",
        ),
      );
    }
    assert.ok(
      await p
        .locator(".signature")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    );
    const logo = p.locator(".logo");
    const logoBounds = await logo.boundingBox();
    await p.evaluate(() => document.querySelector("#about").scrollIntoView());
    const blur = p.locator(".header-blur.active");
    await blur.waitFor();
    assert.deepEqual(await logo.boundingBox(), logoBounds);
    // In light mode, blur the actual page colors without a tinted overlay.
    assert.equal(
      await blur.evaluate((el) => getComputedStyle(el, "::after").content),
      "none",
    );
    const layers = await blur.locator("i").evaluateAll((nodes) =>
      nodes.map((el) => {
        const style = getComputedStyle(el);
        return {
          height: el.getBoundingClientRect().height,
          radius: parseFloat(style.backdropFilter.slice(5)),
          mask: style.maskImage,
          background: style.backgroundColor,
        };
      }),
    );
    assert.ok(layers.length >= 3);
    for (const [i, layer] of layers.entries()) {
      assert.match(layer.mask, /linear-gradient/);
      assert.equal(layer.background, "rgba(0, 0, 0, 0)");
      assert.ok(layer.radius > 0);
      if (i) {
        assert.ok(layer.radius > layers[i - 1].radius);
        assert.ok(layer.height < layers[i - 1].height);
      }
    }
    await p.evaluate(() => window.scrollTo(0, 0));
    await blur.waitFor({ state: "detached" });
    await p.click(".mode");
    await p.waitForSelector(".profile");
    if (width <= 720) {
      assert.equal(
        await p.innerText(".brief > section:first-child h2"),
        "Selected project",
      );
      assert.equal(await p.locator('.profile a[href^="mailto:"]').count(), 1);
      assert.equal(await p.locator(".profile .actions .socials a").count(), 3);
      const targets = await p
        .locator(".profile a, .profile button")
        .evaluateAll((nodes) =>
          nodes.map((el) => {
            const { left, right, height } = el.getBoundingClientRect();
            return {
              left,
              right,
              height,
              name: el.getAttribute("aria-label") || el.innerText,
            };
          }),
        );
      for (const target of targets) {
        assert.ok(
          target.height >= 44 && target.left >= 0 && target.right <= width,
          `Invalid mobile target at ${width}px: ${JSON.stringify(target)}`,
        );
      }
    }
    assert.equal(await p.locator(".cursor-ring").count(), 0);
    assert.ok(
      await logo.evaluate(
        (el) =>
          el.inert &&
          el.getBoundingClientRect().bottom < 0 &&
          !el.getAnimations().length,
      ),
    );
    assert.deepEqual(await p.locator(".theme").boundingBox(), themeBounds);
    if (width === 1366 || width === 1280)
      assert.equal(await p.evaluate(() => document.body.scrollHeight), height);
    assert.equal(
      await p.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
      true,
    );
    assert.deepEqual(await p.locator(".mode").boundingBox(), switchBounds);
    await p.click(".mode");
    await p.waitForSelector("#home");
    assert.deepEqual(await logo.boundingBox(), logoBounds);
    assert.equal(await logo.evaluate((el) => el.inert), false);
  }
  await p.hover("nav a:nth-child(2)");
  assert.equal(await p.locator(".cursor-ring[data-visible]").count(), 0);
  assert.equal(
    await p
      .locator("nav a:nth-child(2)")
      .evaluate((el) => getComputedStyle(el).cursor),
    "pointer",
  );
  await p.waitForFunction(
    () => document.querySelector(".slide-links span").offsetWidth > 20,
  );
  await p.context().grantPermissions(["clipboard-write", "clipboard-read"]);
  await p.click(".email button");
  await p.waitForFunction(
    () =>
      document.querySelector(".email [role=status]").textContent === "Copied",
  );
  assert.equal(await p.innerText(".email [role=status]"), "Copied");
  assert.equal(
    await p.evaluate(() => navigator.clipboard.readText()),
    await p.innerText(".email a"),
  );
  await p.click(".foot a[href='#home']");
  await p.setViewportSize({ width: 390, height: 844 });
  assert.equal(
    await p
      .locator("#home")
      .innerText()
      .then((t) => t.includes("Codrix")),
    false,
  );
  const face = p.locator(".bio-window");
  await face.scrollIntoViewIfNeeded();
  const { x, y, width } = await face.boundingBox();
  await p.mouse.move(x + width / 2, y + 70);
  await p.mouse.down();
  await p.mouse.move(x + width / 2 - 95, y + 70, { steps: 12 });
  await p.mouse.up();
  const current = () => p.innerText(".bio-tabs [aria-selected=true]");
  assert.equal(await current(), "Education");
  await p.locator(".bio-tabs button").last().click();
  assert.equal(await current(), "Activity");
  await p.keyboard.press("ArrowRight");
  assert.equal(await current(), "Focus");
  await p.click(".clock");
  assert.match(await p.innerText(".clock"), /^\d\d:\d\d IST$/);
  await p.click(".theme");
  assert.equal(await p.locator(".app").getAttribute("class"), "app dark");
  await p.setViewportSize({ width: 390, height: 844 });
  await p.click(".menu");
  await p.click('nav a[href="#skills"]');
  await p.click(".keys button:nth-child(2)");
  assert.equal(await p.innerText(".readout h3"), "C++");
  // Reproduce the mobile scroll position where the readout covered the Data row.
  const dataSkill = p.getByRole("button", { name: "MySQL", exact: true });
  await dataSkill.evaluate((el) => {
    window.scrollBy(0, el.getBoundingClientRect().top - 280);
  });
  assert.ok(
    await dataSkill.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return [2, rect.height / 2, rect.height - 2].every((y) =>
        el.contains(
          document.elementFromPoint(rect.left + rect.width / 2, rect.top + y),
        ),
      );
    }),
  );
  await dataSkill.click();
  assert.equal(
    await p.innerText(".skill-description"),
    await p.innerText(".readout p"),
  );

  const backgrounds = () =>
    p.evaluate(() =>
      [document.body, document.querySelector(".app")].map(
        (el) => getComputedStyle(el).backgroundColor,
      ),
    );
  const portfolioDark = await backgrounds();
  await p.click(".mode");
  await p.waitForSelector(".profile");
  assert.deepEqual(await backgrounds(), ["rgb(0, 0, 0)", "rgb(0, 0, 0)"]);
  await p.click(".theme");
  assert.deepEqual(await backgrounds(), [
    "rgb(249, 252, 252)",
    "rgb(249, 252, 252)",
  ]);
  await p.click(".theme");
  await p.click(".mode");
  await p.waitForSelector("#home");
  assert.deepEqual(await backgrounds(), portfolioDark);
  for (const selector of [".notebook", ".card"]) {
    const panel = p.locator(selector);
    const height = (await panel.boundingBox()).height;
    for (const button of await panel
      .locator(".tabs button, .steps button")
      .all()) {
      await button.click();
      assert.equal((await panel.boundingBox()).height, height);
      assert.equal(await panel.locator(".panes > :visible").count(), 1);
    }
  }
  await p.click(".trail button:first-child");
  await p.focus(".graph");
  await p.keyboard.press("ArrowLeft");
  const chosen = p.locator(".heatmap .chosen");
  assert.equal(
    await chosen.getAttribute("data-date"),
    storedActivity.days.at(-8)[0],
  );
  for (const [key, index] of [
    ["Home", 0],
    ["End", -1],
  ]) {
    await p.keyboard.press(key);
    assert.equal(
      await chosen.getAttribute("data-date"),
      storedActivity.days.at(index)[0],
    );
    const cell = await chosen.boundingBox();
    const graph = await p.locator(".graph").boundingBox();
    assert.ok(
      cell.x >= graph.x && cell.x + cell.width <= graph.x + graph.width,
    );
  }
  // Verify motion separately from the reduced-motion interaction checks.
  await p.setViewportSize({ width: 1366, height: 768 });
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await p.goto(server.resolvedUrls.local[0] + "#home");
  await p.reload();
  await p.waitForSelector(".welcome");
  assert.equal(
    await p.evaluate(() =>
      document.documentElement.hasAttribute("data-welcome"),
    ),
    true,
  );
  assert.deepEqual(await p.locator(".opening-name span").allTextContents(), [
    "Devanshu",
    "Verma",
  ]);
  assert.equal(await p.locator(".rail").count(), 0);
  await p.waitForSelector(".welcome", { state: "detached" });
  assert.equal(
    await p.evaluate(() =>
      document.documentElement.hasAttribute("data-welcome"),
    ),
    false,
  );
  await p.reload();
  await p.waitForSelector(".personal");
  assert.equal(await p.locator(".welcome").count(), 0);
  const floatState = () =>
    p
      .locator(".personal")
      .evaluate(
        (el) =>
          el.getAnimations().find((a) => a.animationName === "float-profile")
            ?.playState,
      );
  await p.mouse.move(30, 200);
  assert.equal(await floatState(), "running");
  await p.waitForSelector(".cursor-ring[data-visible]", { state: "attached" });
  assert.equal(
    await p.evaluate(() =>
      document.documentElement.hasAttribute("data-custom-cursor"),
    ),
    true,
  );
  for (const selector of [
    "html",
    ".theme",
    "nav a",
    ".bio-window",
    ".heatmap i",
  ]) {
    assert.equal(
      await p
        .locator(selector)
        .first()
        .evaluate((el) => getComputedStyle(el).cursor),
      "none",
    );
  }
  await p.hover(".theme");
  await p.waitForSelector(".cursor-ring[data-hover]", { state: "attached" });
  await p.mouse.down();
  assert.equal(await p.locator(".cursor-ring[data-down]").count(), 1);
  await p.mouse.up();
  assert.equal(await p.locator(".cursor-ring[data-down]").count(), 0);
  await p.click(".theme");
  await p.waitForFunction(
    () =>
      !document.documentElement.hasAttribute("data-theme-swap") &&
      !document.documentElement.hasAttribute("data-theme-dir"),
  );
  await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(
    () =>
      !document
        .querySelector(".personal")
        .getAnimations()
        .some((a) => a.animationName === "enter"),
  );
  const card = await p.locator(".personal").boundingBox();
  await p.mouse.move(card.x + card.width / 2, card.y + 80);
  await p.waitForFunction(() =>
    document
      .querySelector(".personal")
      .getAnimations()
      .some((a) => a.playState === "paused"),
  );
  assert.equal(await floatState(), "paused");
  await p.locator(".bio-tabs button").last().click();
  await p.mouse.move(30, 200);
  await p.waitForFunction(() =>
    document
      .querySelector(".personal")
      .getAnimations()
      .some(
        (a) => a.animationName === "float-profile" && a.playState === "running",
      ),
  );
  for (const id of [
    "about",
    "skills",
    "work",
    "journey",
    "activity",
    "contact",
  ]) {
    await p.evaluate(
      (id) =>
        document.getElementById(id).scrollIntoView({ behavior: "instant" }),
      id,
    );
    await p.waitForFunction(
      (id) =>
        document.querySelector("#" + id + " h2").dataset.reveal === "visible",
      id,
    );
    await p.waitForFunction(
      (id) =>
        document.querySelector(".slide-links [aria-current]")?.hash ===
        "#" + id,
      id,
    );
    const [label, heading] = await p
      .locator("#" + id + " :is(.label,h2)")
      .evaluateAll((nodes) =>
        nodes.map((el) => {
          const style = getComputedStyle(el);
          return [style.animationName, parseFloat(style.animationDelay)];
        }),
      );
    assert.equal(heading[0], "unfold");
    assert.ok(heading[1] > label[1]);
  }
  await p.evaluate(() =>
    scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
  );
  await p.waitForSelector('#about h2[data-reveal="done"]');
  await p.evaluate(() =>
    document.getElementById("about").scrollIntoView({ behavior: "instant" }),
  );
  await p.waitForFunction(() => window.scrollY < window.innerHeight);
  assert.equal(
    await p
      .locator("#about h2")
      .evaluate((el) => getComputedStyle(el).animationName),
    "none",
  );
  assert.equal(
    await p.locator("#about h2").evaluate((el) => getComputedStyle(el).opacity),
    "1",
  );
  assert.equal(await p.locator("#work .source").count(), 1);
  assert.equal(await p.locator("#work details").count(), 0);
  await p.goto(server.resolvedUrls.local[0] + "?intro=replay");
  await p.waitForSelector(".welcome");
  await p.keyboard.press("Escape");
  await p.waitForSelector(".welcome", { state: "detached" });
  assert.equal(await p.locator(".app").evaluate((el) => el.inert), false);
  assert.equal(await p.locator("main").evaluate((el) => el.inert), false);
  await p.goto(server.resolvedUrls.local[0] + "?view=recruiter#r-skills");
  await p.waitForSelector(".profile");
  assert.equal(new URL(p.url()).hash, "#recruiter");
  await p.mouse.move(40, 40);
  assert.equal(
    await p.evaluate(() =>
      document.documentElement.hasAttribute("data-custom-cursor"),
    ),
    false,
  );
  assert.equal(
    await p.evaluate(() => getComputedStyle(document.documentElement).cursor),
    "auto",
  );
  assert.equal(
    await p.locator(".mode").evaluate((el) => getComputedStyle(el).cursor),
    "pointer",
  );
  // A direct recruiter visit starts with no logo flash. Both directions animate
  // only when switching views, including on a compact header.
  const mark = p.locator(".logo");
  assert.ok(
    await mark.evaluate((el) => el.inert && !el.getAnimations().length),
  );
  for (const width of [1366, 390]) {
    await p.setViewportSize({ width, height: 768 });
    for (const recruiter of [false, true]) {
      await p.click(".mode");
      await p.waitForFunction(() =>
        document
          .querySelector(".logo")
          .getAnimations()
          .some((animation) => animation.transitionProperty === "translate"),
      );
      await mark.evaluate((el) =>
        Promise.all(el.getAnimations().map((animation) => animation.finished)),
      );
      assert.equal(await mark.isVisible(), !recruiter);
      assert.equal(await mark.evaluate((el) => el.inert), recruiter);
    }
  }
  await p.goto(server.resolvedUrls.local[0] + "?legacy=1#stack");
  await p.waitForSelector("#skills");
  assert.equal(new URL(p.url()).hash, "#skills");
  const updatedActivity = {
    total: storedActivity.total + 3,
    days: storedActivity.days.map((d, i) =>
      i === storedActivity.days.length - 1 ? [d[0], d[1] + 3, 2] : d,
    ),
  };
  await p.route("**/api/activity", (route) =>
    route.fulfill({ json: updatedActivity }),
  );
  await p.goto(server.resolvedUrls.local[0] + "#activity");
  await p.waitForFunction(
    (expected) =>
      document
        .querySelector(".calendar .line:last-child span")
        ?.textContent.startsWith(expected + " "),
    updatedActivity.total,
  );
  await b.close();
} finally {
  await server.close();
}
