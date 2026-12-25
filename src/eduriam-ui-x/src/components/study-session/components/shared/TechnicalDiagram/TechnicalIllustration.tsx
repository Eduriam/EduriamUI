import { Box, Typography } from "@adapters/mui";

import React from "react";

import type { TechnicalIllustrationId } from "./contract";
import { technicalIllustrations } from "./technicalIllustrations";

export interface TechnicalIllustrationProps {
  illustration: TechnicalIllustrationId;
  label?: string;
}

export function TechnicalIllustration({
  illustration,
  label,
}: TechnicalIllustrationProps) {
  const artwork = technicalIllustrations[illustration];
  if (!artwork) return null;
  return (
    <Box
      component="figure"
      sx={{ m: 0, display: "grid", justifyItems: "center", minWidth: 0 }}
    >
      <Box
        component="img"
        src={artwork.src}
        alt={label ? "" : artwork.label}
        width={160}
        height={160}
        draggable={false}
        data-diagram-artwork=""
        sx={{ display: "block", width: "100%", height: "auto", maxWidth: 224 }}
      />
      {label && (
        <Typography
          component="figcaption"
          sx={{
            mt: 0.25,
            textAlign: "center",
            fontSize: "clamp(.875rem, 2.4cqi, 1.15rem)",
            fontWeight: 700,
            overflowWrap: "anywhere",
          }}
        >
          {label}
        </Typography>
      )}
    </Box>
  );
}
