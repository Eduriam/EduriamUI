import { Box } from "@adapters/mui";

import React from "react";

import {
  DatabaseTable,
  type IDatabaseTable,
} from "../../../video-components/components/DatabaseTable/DatabaseTable";
import {
  type ITechnicalDiagram,
  VideoTechnicalDiagram,
} from "../../../video-components/components/TechnicalDiagram/VideoTechnicalDiagram";
import type { BaseSlide } from "../../BaseSlide";

export interface IDatabaseTableSlide
  extends BaseSlide, Omit<IDatabaseTable, "type" | "column" | "endTime"> {
  type: "DATABASE_TABLE_SLIDE";
}

export interface ITechnicalDiagramSlide
  extends BaseSlide, Omit<ITechnicalDiagram, "type" | "column" | "endTime"> {
  type: "TECHNICAL_DIAGRAM_SLIDE";
}

export function DatabaseTableSlide({ slide }: { slide: IDatabaseTableSlide }) {
  return (
    <Box sx={{ position: "absolute", inset: 0, bgcolor: "background.default" }}>
      <DatabaseTable
        comp={{ ...slide, type: "DATABASE_TABLE", column: "first" }}
      />
    </Box>
  );
}

export function TechnicalDiagramSlide({
  slide,
}: {
  slide: ITechnicalDiagramSlide;
}) {
  return (
    <Box sx={{ position: "absolute", inset: 0, bgcolor: "background.default" }}>
      <VideoTechnicalDiagram
        comp={{ ...slide, type: "TECHNICAL_DIAGRAM", column: "first" }}
      />
    </Box>
  );
}
