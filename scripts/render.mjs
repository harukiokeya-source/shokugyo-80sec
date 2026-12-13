// 使い方: npm run ep -- 002-shosha
// public/episodes/002-shosha.json を読み、out/002-shosha.mp4 を書き出す
import { execSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";

const id = process.argv[2];
if (!id) {
  console.error("エピソードIDを指定してください（例: npm run ep -- 002-shosha）");
  process.exit(1);
}
const json = `public/episodes/${id}.json`;
if (!existsSync(json)) {
  console.error(`${json} がありません`);
  process.exit(1);
}
mkdirSync("out", { recursive: true });
const cmd = [
  "npx remotion render src/index.ts CareerLife",
  `out/${id}.mp4`,
  `--props=./${json}`,
  "--gl=swangle",
  "--concurrency=2",
  "--x264-preset=veryfast",
  "--license-key=free-license",
].join(" ");
console.log(cmd);
execSync(cmd, { stdio: "inherit" });

// 仕上がりチェック：80秒か
const dur = execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 out/${id}.mp4`).toString().trim();
console.log(`duration: ${dur}s`);
if (Math.abs(parseFloat(dur) - 80) > 0.5) {
  console.error("長さが80秒ではありません");
  process.exit(1);
}

// 仕上がりチェック：音声（BGM・効果音）が入っているか
const streams = execSync(`ffprobe -v error -show_entries stream=codec_type -of csv=p=0 out/${id}.mp4`).toString();
if (!streams.includes("audio")) {
  console.error("音声トラックがありません（public/audio/ と CareerVideo.tsx の SoundTrack を確認）");
  process.exit(1);
}
const vol = execSync(`ffmpeg -hide_banner -i out/${id}.mp4 -af volumedetect -vn -f null - 2>&1`).toString();
const mean = parseFloat((vol.match(/mean_volume: (-?[\d.]+) dB/) || [])[1]);
console.log(`audio mean_volume: ${mean} dB`);
if (!(mean > -45)) {
  console.error("音声がほぼ無音です");
  process.exit(1);
}
