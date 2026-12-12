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
