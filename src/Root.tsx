import React from "react";
import { Composition, staticFile } from "remotion";
import { CareerVideo, Episode, totalFrames } from "./CareerVideo";

// 台本は public/episodes/*.json。レンダー時に --props で差し替える
const defaultEpisode: Episode = require("../public/episodes/001-kaikeishi.json");

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="CareerLife"
      component={CareerVideo}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={totalFrames}
      defaultProps={{ episode: defaultEpisode }}
    />
  );
};

export { staticFile };
