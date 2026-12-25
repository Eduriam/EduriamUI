import { AbsoluteFill, Html5Audio, Sequence } from "remotion";

import React from "react";

import { millisecondsToFrames } from "../util/timing";
import type { Scene } from "../video-scenes/Scene";
import { SlideFactory } from "../video-slides/factory/SlideFactory";
import type { Video } from "../video/Video";
import type { VideoDefinition } from "../video/VideoDefinition";
import { buildSlideTimings } from "./slideTiming";

interface SceneRendererProps {
  scene: Scene;
  fps: number;
  sceneDurationFrames: number;
}

const SceneRenderer: React.FC<SceneRendererProps> = ({
  scene,
  fps,
  sceneDurationFrames,
}) => {
  const slideTimings = buildSlideTimings(
    scene.slides,
    fps,
    sceneDurationFrames,
  );

  return (
    <AbsoluteFill>
      {scene.audio ? (
        <Html5Audio
          src={scene.audio.url}
          trimBefore={millisecondsToFrames(scene.audio.startMs ?? 0, fps)}
          trimAfter={
            scene.audio.endMs === null || scene.audio.endMs === undefined
              ? undefined
              : millisecondsToFrames(scene.audio.endMs, fps)
          }
          pauseWhenBuffering
        />
      ) : null}
      {slideTimings.map(({ slide, from, durationInFrames }, index) => (
        <Sequence
          key={`${slide.id}-${index}`}
          from={from}
          durationInFrames={durationInFrames}
        >
          <AbsoluteFill>{SlideFactory.renderSlide(slide, fps)}</AbsoluteFill>
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

type CompositionProps = {
  scenes: Scene[];
  fps: number;
};

export const Composition: React.FC<CompositionProps> = ({ scenes, fps }) => {
  let currentFrame = 0;

  return (
    <AbsoluteFill>
      {scenes.map((scene, idx) => {
        const sceneDurationFrames = Math.round((scene.duration / 1000) * fps);
        const sceneStartFrame = currentFrame;
        currentFrame += sceneDurationFrames;

        return (
          <Sequence
            key={scene.id ?? `scene-${idx}`}
            from={sceneStartFrame}
            durationInFrames={sceneDurationFrames}
          >
            <SceneRenderer
              scene={scene}
              fps={fps}
              sceneDurationFrames={sceneDurationFrames}
            />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

/**
 * Static builder for Remotion video compositions.
 * Use {@link VideoBuilder.buildVideo} to create a {@link Video} from a {@link VideoDefinition}.
 */
export class VideoBuilder {
  static durationInFrames(scenes: Scene[], fps: number): number {
    return scenes.reduce(
      (total, scene) => total + Math.round((scene.duration / 1000) * fps),
      0,
    );
  }

  /**
   * Builds a Remotion composition from a {@link VideoDefinition}.
   *
   * Iterates through scenes, delegates slide rendering to {@link SlideFactory},
   * calculates the total duration from individual scene durations,
   * and returns a {@link Video} ready for the Remotion Player.
   */
  static buildVideo(definition: VideoDefinition): Video {
    const { scenes, fps, videoWidth, videoHeight } = definition;

    const durationInFrames = VideoBuilder.durationInFrames(scenes, fps);

    const videoComponent: React.FC = () => (
      <Composition scenes={scenes} fps={fps} />
    );

    return {
      fps,
      videoWidth,
      videoHeight,
      durationInFrames,
      videoComponent,
    };
  }
}
