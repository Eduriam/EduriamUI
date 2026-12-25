import { Box } from "@adapters/mui";
import { Player, type PlayerRef } from "@remotion/player";

import React, {
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";

import { millisecondsToFrames } from "../util/timing";
import { Composition, VideoBuilder } from "../video-builder/VideoBuilder";
import { Caption } from "../video-scenes/Scene";
import type { VideoDefinition } from "../video/VideoDefinition";
import styles from "./VideoPlayer.module.css";
import { Captions } from "./components/Captions/Captions";
import {
  VideoOverlayControls,
  type VideoPlaybackState,
} from "./components/VideoOverlayControls/VideoOverlayControls";

export type { PlayerRef } from "@remotion/player";
export type { VideoPlaybackState } from "./components/VideoOverlayControls/VideoOverlayControls";

const HOVER_HIDE_DELAY_MS = 2500;

export interface VideoPlaybackHandle {
  pauseAndGetFrame(): number | undefined;
}

export interface IVideoPlayer {
  playbackRef?: React.Ref<VideoPlaybackHandle>;
  /** The video definition that describes what to render. */
  videoDefinition: VideoDefinition;
  /** Optional captions in Remotion Caption format. */
  captions?: Caption[];
  /** Whether to start playing immediately. @default false */
  autoPlay?: boolean;
  /** Optional style for the player container (e.g. height: "100%" to fill parent). */
  style?: React.CSSProperties;
  /** Fired when the video reaches the end. */
  onEnded?: () => void;
  /** Forces the player to pause when true. */
  paused?: boolean;
  /** External seek request; revision permits repeated seeks to the same time. */
  seekRequest?: { timeMs: number; revision: number };
}

/**
 * Renders a Remotion `<Player>` with built-in overlay controls
 * (play / pause / replay, mute, progress bar with seek).
 */
export const VideoPlayer: React.FC<IVideoPlayer> = ({
  videoDefinition,
  captions,
  autoPlay = false,
  style: styleProp,
  onEnded,
  paused = false,
  seekRequest,
  playbackRef,
}) => {
  const playerRef = useRef<PlayerRef>(null);
  useImperativeHandle(
    playbackRef,
    () => ({
      pauseAndGetFrame() {
        const player = playerRef.current;
        if (!player) return undefined;
        player.pause();
        return player.getCurrentFrame();
      },
    }),
    [],
  );

  const { fps, scenes, videoWidth, videoHeight } = videoDefinition;
  const durationInFrames = VideoBuilder.durationInFrames(scenes, fps);
  const inputProps = useMemo(() => ({ scenes, fps }), [scenes, fps]);

  const [currentFrame, setCurrentFrame] = useState(0);
  const [playbackState, setPlaybackState] = useState<VideoPlaybackState>(
    autoPlay ? "playing" : "paused",
  );

  const [isMuted, setIsMuted] = useState(false);
  const [hovered, setHovered] = useState(false);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout>>();

  // Subscribe to Remotion player events.
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    const onFrame = ({ detail }: { detail: { frame: number } }) => {
      setCurrentFrame(detail.frame);
    };
    const onSeek = ({ detail }: { detail: { frame: number } }) => {
      setCurrentFrame(detail.frame);
      setPlaybackState((state) => (state === "ended" ? "paused" : state));
    };

    const onPlay = () => setPlaybackState("playing");
    const onPause = () => {
      setPlaybackState((prev) => (prev === "ended" ? prev : "paused"));
    };
    const handleEnded = () => {
      setPlaybackState("ended");
      onEnded?.();
    };

    player.addEventListener("frameupdate", onFrame);
    player.addEventListener("seeked", onSeek);
    player.addEventListener("play", onPlay);
    player.addEventListener("pause", onPause);
    player.addEventListener("ended", handleEnded);

    return () => {
      player.removeEventListener("frameupdate", onFrame);
      player.removeEventListener("seeked", onSeek);
      player.removeEventListener("play", onPlay);
      player.removeEventListener("pause", onPause);
      player.removeEventListener("ended", handleEnded);
    };
  }, [durationInFrames, scenes, onEnded]);

  useEffect(() => {
    if (!seekRequest) return;
    playerRef.current?.seekTo(
      Math.max(
        0,
        Math.min(
          durationInFrames - 1,
          millisecondsToFrames(seekRequest.timeMs, fps),
        ),
      ),
    );
  }, [seekRequest, fps, durationInFrames]);

  // Sync mute state with the player.
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    if (isMuted) player.mute();
    else player.unmute();
  }, [isMuted]);

  useEffect(() => {
    if (!paused) return;
    const player = playerRef.current;
    if (!player) return;
    player.pause();
  }, [paused]);

  // ---------------------------------------------------------------------------
  // Playback handlers
  // ---------------------------------------------------------------------------

  const handlePlayPause = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    if (playbackState === "playing") player.pause();
    else player.play();
  }, [playbackState]);

  const handleRestart = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    player.seekTo(0);
    player.play();
    setPlaybackState("playing");
  }, []);

  const handleSeek = useCallback(
    (fraction: number) => {
      const player = playerRef.current;
      if (!player) return;
      player.seekTo(Math.round(fraction * (durationInFrames - 1)));
    },
    [durationInFrames],
  );

  const handleMuteToggle = useCallback(() => setIsMuted((prev) => !prev), []);

  // ---------------------------------------------------------------------------
  // Hover logic
  // ---------------------------------------------------------------------------

  const handleMouseEnter = useCallback(() => {
    clearTimeout(hoverTimerRef.current);
    setHovered(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    clearTimeout(hoverTimerRef.current);
    setHovered(false);
  }, []);

  const handleMouseMove = useCallback(() => {
    if (playbackState !== "playing") return;
    setHovered(true);
    clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(
      () => setHovered(false),
      HOVER_HIDE_DELAY_MS,
    );
  }, [playbackState]);

  useEffect(() => () => clearTimeout(hoverTimerRef.current), []);

  const handleVideoClick = useCallback(() => {
    if (playbackState === "ended") return;
    handlePlayPause();
  }, [playbackState, handlePlayPause]);

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  if (!durationInFrames || !fps || !videoWidth || !videoHeight) {
    throw new Error(
      "RemotionVideoPlayer: definition is missing required fields (durationInFrames, fps, videoWidth, videoHeight).",
    );
  }

  return (
    <Box
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
      onClick={handleVideoClick}
      sx={{
        position: "relative",
        cursor: "pointer",
        width: "100%",
        ...styleProp,
      }}
    >
      <Player
        ref={playerRef as React.RefObject<PlayerRef>}
        component={Composition}
        inputProps={inputProps}
        durationInFrames={durationInFrames}
        fps={fps}
        compositionWidth={videoWidth}
        compositionHeight={videoHeight}
        style={{ width: "100%", ...styleProp }}
        controls={false}
        autoPlay={autoPlay}
        clickToPlay={false}
        allowFullscreen={false}
        className={styles.hideTime}
        acknowledgeRemotionLicense={true}
      />

      <VideoOverlayControls
        playbackState={playbackState}
        progress={
          playbackState === "ended"
            ? 100
            : (currentFrame / durationInFrames) * 100
        }
        isMuted={isMuted}
        visible={hovered}
        onPlayPause={handlePlayPause}
        onRestart={handleRestart}
        onMuteToggle={handleMuteToggle}
        onSeek={handleSeek}
      />

      {Array.isArray(captions) && captions.length > 0 && (
        <Captions
          captions={captions}
          currentTimeMs={(currentFrame / fps) * 1000}
          visible={isMuted}
        />
      )}
    </Box>
  );
};

export default VideoPlayer;
