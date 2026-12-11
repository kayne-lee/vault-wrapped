/**
 * Encodes JPEG frames to an H.264 MP4 inside Chrome with WebCodecs, so making
 * the demo video needs no ffmpeg. Driven by scripts/demo/record.mjs.
 */
import { ArrayBufferTarget, Muxer } from "mp4-muxer";

const FPS = 30;
let muxer: Muxer<ArrayBufferTarget>;
let encoder: VideoEncoder;
let frameNo = 0;

async function start(width: number, height: number): Promise<string> {
	const candidates = ["avc1.64002A", "avc1.640028", "avc1.4D002A", "avc1.42E02A"];
	let codec = "";
	for (const c of candidates) {
		const { supported } = await VideoEncoder.isConfigSupported({ codec: c, width, height, bitrate: 10_000_000, framerate: FPS });
		if (supported) {
			codec = c;
			break;
		}
	}
	if (!codec) throw new Error("This Chrome can't encode H.264");
	muxer = new Muxer({ target: new ArrayBufferTarget(), video: { codec: "avc", width, height, frameRate: FPS }, fastStart: "in-memory" });
	encoder = new VideoEncoder({
		output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
		error: (e) => console.error(e),
	});
	encoder.configure({ codec, width, height, bitrate: 10_000_000, framerate: FPS, avc: { format: "avc" } });
	return codec;
}

/** Adds one captured frame, shown for `repeat` output frames. */
async function add(jpegBase64: string, repeat: number): Promise<void> {
	const bytes = Uint8Array.from(atob(jpegBase64), (c) => c.charCodeAt(0));
	const bmp = await createImageBitmap(new Blob([bytes], { type: "image/jpeg" }));
	for (let i = 0; i < repeat; i++) {
		const frame = new VideoFrame(bmp, { timestamp: Math.round((frameNo * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
		encoder.encode(frame, { keyFrame: frameNo % (FPS * 2) === 0 });
		frame.close();
		frameNo++;
	}
	bmp.close();
	if (encoder.encodeQueueSize > 10) await encoder.flush();
}

async function finish(): Promise<string> {
	await encoder.flush();
	muxer.finalize();
	const bytes = new Uint8Array(muxer.target.buffer);
	let bin = "";
	for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
	return btoa(bin);
}

(window as unknown as Record<string, unknown>).encoder = { start, add, finish };
