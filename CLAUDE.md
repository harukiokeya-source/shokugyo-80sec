# 職業人生80秒（Instagram職業アカ）

就活生向けに、ひとつの職業の「入社から定年まで」を80秒の縦型ローポリ3D動画で見せるRemotionプロジェクト。

## 仕組み
- 台本は `public/episodes/<番号>-<ローマ字>.json` に1本1ファイル（例：`001-kaikeishi.json`）
- `npm run ep -- <ID>` で `out/<ID>.mp4` を書き出す（1080x1920 / 30fps / 80秒、約7分かかる）
- 静止画チェック：`npm run still -- out/check.png --frame=600 --props=./public/episodes/<ID>.json`
- 構成：フック4秒 → 年齢ステージ9.5秒×7 → アウトロ9.5秒（`src/CareerVideo.tsx`）
- 3Dシーンは `src/Scene3D.tsx`。stage.prop で場面が決まる：
  laptop（机とPC）/ papers（夜の書類の山）/ team（後輩に指示）/ chart（伸びる棒グラフ）/ building（高層ビル群）/ fork（分かれ道）/ sunset（夕日）
- ステージは必ず7つ。年齢は22歳から始め、最後は60歳前後

## 音（BGM・効果音）
- 動画には必ずBGMと効果音を入れる（2026-12-13〜。001-kaikeishi は無音版で投稿済み）
- 音源は `public/audio/*.mp3`。`python3 scripts/make_audio.py` で数式から合成した自作音源なので権利の心配なし。外部の音源は使わない
- 鳴らす位置は `src/CareerVideo.tsx` の `SoundTrack`：フック＝ドン、各ステージ頭＝シュッ、文字＝ポン、年収＝チャリン、メーター＝カチ、アウトロ＝チャイム。BGM音量は `BGM_VOL`
- `npm run ep` は80秒に加えて、音声トラックがあること・無音でないことも確認する。失敗したら投稿しない

## 台本JSONのルール
- `job`（職種）、`sub`（ルート）、`accent`（職種ごとに色を変える）、`hook`（\nで3行に改行）、`stages`×7、`outro`、`choices`（A/B/Cの3つ）、`cta`、`note`
- stage：`age`, `title`, `lines`（2行、各20字以内）, `salary`（15字以内）, `busy`/`fun`（1〜5）, `hair`（年齢とともに黒→白髪）, `prop`, `image`（null）
- 年収などの数字は、その場でWeb検索して根拠のある一般的な目安だけを使う。見つからない数字は出さない
- `note` には必ず「※年収は一般的な目安。会社・評価で変わります」の趣旨を入れる
- 特定企業を貶める表現、断定的な待遇の表現はしない

## ネタ表
- 30日分のネタは Claude Sheet「職業アカ 30日分ネタ表」：https://claude.ai/artifact/McwSRqoEzvRN1vv67JQTe1
- 列：日 / 職種 / ルート・切り口 / 冒頭フック / 最後の分岐 / 状態（未着手・試作済み・投稿済み）

## キャプション
- 冒頭にフックの問い、次に「A/B/Cどれ？コメントで👇」、最後にハッシュタグ。ハッシュタグは5個まで
