import { Box, useMediaQuery } from "@adapters/mui";
import { useCurrentFrame, useVideoConfig } from "remotion";

import React from "react";

import { TechnicalDiagram } from "../../../../study-session/components/shared/TechnicalDiagram/TechnicalDiagram";
import type { TechnicalDiagramData } from "../../../../study-session/components/shared/TechnicalDiagram/contract";
import type { BaseVideoComponent } from "../../VideoComponent";

export interface TechnicalDiagramStep {
  id: string;
  /** Milliseconds relative to this component. */
  startTime: number;
  connectionId: string;
}

export interface ITechnicalDiagram
  extends BaseVideoComponent, TechnicalDiagramData {
  type: "TECHNICAL_DIAGRAM";
  steps?: TechnicalDiagramStep[];
}

export function VideoTechnicalDiagram({ comp }: { comp: ITechnicalDiagram }) {
  const { fps } = useVideoConfig();
  const currentMs = (useCurrentFrame() * 1000) / fps;
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const steps = comp.steps ?? [];
  const step = steps.reduce<TechnicalDiagramStep | undefined>(
    (latest, candidate) =>
      candidate.startTime <= currentMs &&
      (!latest || latest.startTime <= candidate.startTime)
        ? candidate
        : latest,
    undefined,
  );
  const nextTime = steps.reduce(
    (next, candidate) =>
      candidate.startTime > currentMs
        ? Math.min(next, candidate.startTime)
        : next,
    Infinity,
  );
  const progress =
    step && !reducedMotion
      ? Math.min(
          1,
          (currentMs - step.startTime) /
            Math.min(650, nextTime - step.startTime),
        )
      : 1;

  return (
    <Box
      sx={{
        position: "absolute",
        inset: 0,
        display: "grid",
        alignItems: "safe center",
        p: 1.5,
        overflow: "auto",
      }}
    >
      <TechnicalDiagram
        {...comp}
        activeConnectionId={step?.connectionId}
        progress={progress}
      />
    </Box>
  );
}
