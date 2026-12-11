// Records the launch demo video and the README card images.
//
//   npm run demo
//
// Drives your installed Google Chrome headlessly (no browser download), plays
// the story with sample stats, captures frames over the DevTools screencast,
// and encodes them to MP4 inside Chrome with WebCodecs (no ffmpeg needed).
// Writes marketing/year-in-notes-demo.mp4, its thumbnail
// (marketing/year-in-notes-thumbnail.png, the end slide) and docs/images/*.png.
import { createServer } from "node:http";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright-core";

const ROOT = process.cwd();
const W = 1080;
const H = 1920;
const FPS = 30;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png" };

// Tiny static server for the repo, on localhost only.
const server = createServer(async (req, res) => {
	const path = normalize(join(ROOT, decodeURIComponent(new URL(req.url, "http://x").pathname)));
	if (!path.startsWith(ROOT)) return res.writeHead(403).end();
	let body;
	try {
		body = await readFile(path);
	} catch {
		return res.writeHead(404).end();
	}
	res.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" }).end(body);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({ channel: "chrome", headless: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

try {
	const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
	page.on("pageerror", (e) => console.error("[page]", e.message));
	await page.goto(`${base}/scripts/demo/index.html`);
	await page.waitForFunction(() => "demo" in window);

	// README images first, from the same renderer the plugin uses for "Save image".
	await mkdir("docs/images", { recursive: true });
	for (const id of ["big-number", "streak", "personality", "summary"]) {
		const b64 = await page.evaluate((id) => window.demo.cardPng(id, 0.5), id);
		await writeFile(`docs/images/card-${id}.png`, Buffer.from(b64, "base64"));
		console.log(`docs/images/card-${id}.png`);
	}

	// Start on the face-down personality card: the hook.
	await page.evaluate(() => window.demo.goTo("personality"));
	await sleep(1200);

	const cdp = await page.context().newCDPSession(page);
	const frames = [];
	cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
		frames.push({ data, t: metadata.timestamp });
		cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
	});
	await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: W, maxHeight: H, everyNthFrame: 1 });

	const beat = async (ms, fn) => {
		if (fn) await page.evaluate(fn);
		await sleep(ms);
	};
	await beat(900);
	await beat(2600, () => window.demo.next()); // drumroll, flip, confetti
	await beat(2100, () => window.demo.goTo("big-number"));
	await beat(1500, () => window.demo.goTo("streak"));
	await beat(1400, () => window.demo.goTo("writing-hour"));
	await beat(1400, () => window.demo.goTo("top-note"));
	await beat(1300, () => window.demo.goTo("top-tags"));
	await beat(2700, () => window.demo.goTo("summary"));
	await beat(2600, () => window.demo.end());
	await cdp.send("Page.stopScreencast");
	console.log(`captured ${frames.length} frames`);

	// Thumbnail: the settled end slide. It's also the video's first frame, so
	// apps that use frame one as the cover show it.
	await sleep(400);
	const thumb = await page.screenshot({ type: "png" });
	await mkdir("marketing", { recursive: true });
	await writeFile("marketing/year-in-notes-thumbnail.png", thumb);
	const thumbJpeg = (await page.screenshot({ type: "jpeg", quality: 95 })).toString("base64");
	console.log("marketing/year-in-notes-thumbnail.png");

	// Resample to a constant 30 fps: each output frame shows the latest capture.
	const t0 = frames[0].t;
	const duration = frames.at(-1).t - t0 + 0.5;
	const total = Math.round(duration * FPS);
	const counts = new Array(frames.length).fill(0);
	for (let k = 0, j = 0; k < total; k++) {
		const t = t0 + k / FPS;
		while (j + 1 < frames.length && frames[j + 1].t <= t) j++;
		counts[j]++;
	}

	const enc = await browser.newPage();
	enc.on("pageerror", (e) => console.error("[encoder]", e.message));
	await enc.goto(`${base}/scripts/demo/encoder.html`);
	await enc.waitForFunction(() => "encoder" in window);
	const codec = await enc.evaluate(([w, h]) => window.encoder.start(w, h), [W, H]);
	await enc.evaluate(([d, n]) => window.encoder.add(d, n), [thumbJpeg, 1]);
	for (let i = 0; i < frames.length; i++) {
		if (counts[i]) await enc.evaluate(([d, n]) => window.encoder.add(d, n), [frames[i].data, counts[i]]);
	}
	const mp4 = Buffer.from(await enc.evaluate(() => window.encoder.finish()), "base64");
	await writeFile("marketing/year-in-notes-demo.mp4", mp4);
	console.log(`marketing/year-in-notes-demo.mp4 (${codec}, ${((total + 1) / FPS).toFixed(1)} s, ${(mp4.length / 1e6).toFixed(1)} MB, ${(frames.length / duration).toFixed(0)} captured fps)`);
} finally {
	await browser.close();
	server.close();
}
