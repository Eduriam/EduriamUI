import { Box, Typography } from "@adapters/mui";

import React, { useEffect, useMemo, useRef, useState } from "react";

import { TechnicalIllustration } from "./TechnicalIllustration";
import {
  type TechnicalDiagramData,
  type TechnicalNode,
  validateTechnicalDiagram,
} from "./contract";
import { type DiagramNodeBounds, connectionPath } from "./diagramGeometry";
import { technicalIllustrations } from "./technicalIllustrations";

const nodeName = (node: TechnicalNode) =>
  node.label ??
  (node.illustration
    ? technicalIllustrations[node.illustration].label
    : node.id);

type Props = TechnicalDiagramData & {
  activeConnectionId?: string;
  progress?: number;
};

function DiagramNode({ node }: { node: TechnicalNode }) {
  return (
    <Box
      component="li"
      data-diagram-node={node.id}
      sx={{ minWidth: 0, textAlign: "center", listStyle: "none" }}
    >
      <Box sx={{ width: "min(100%, clamp(76px, 30cqi, 144px))", mx: "auto" }}>
        {node.illustration ? (
          <TechnicalIllustration
            illustration={node.illustration}
            label={node.label}
          />
        ) : (
          <Typography
            variant="subtitle1"
            fontWeight={700}
            sx={{ overflowWrap: "anywhere" }}
          >
            {node.label}
          </Typography>
        )}
      </Box>
      {!!node.fields?.length && (
        <Box component="dl" sx={{ mx: "auto", mt: 0.75, mb: 0, maxWidth: 260 }}>
          {node.fields.map((field, index) => (
            <Box
              key={field.name + index}
              sx={{
                display: "flex",
                justifyContent: "space-between",
                flexWrap: "wrap",
                alignItems: "baseline",
                columnGap: 1,
                px: 0.5,
                py: 0.25,
                overflowWrap: "anywhere",
                textAlign: "left",
              }}
            >
              <Typography component="dt" variant="code">
                {field.name}
              </Typography>
              <Typography
                component="dd"
                variant="code"
                sx={{ m: 0, color: "text.secondary" }}
              >
                {field.dataType}
                {field.key && ` · ${field.key}`}
              </Typography>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}

function useDiagramBounds(
  grid: React.RefObject<HTMLUListElement>,
  nodes: TechnicalNode[],
) {
  const [layout, setLayout] = useState<{
    width: number;
    height: number;
    bounds: Map<string, DiagramNodeBounds>;
  }>();
  useEffect(() => {
    const element = grid.current;
    if (!element) return;
    const items = Array.from(element.children) as HTMLElement[];
    function measure() {
      if (!element) return;
      const origin = element.getBoundingClientRect();
      const width = element.offsetWidth;
      const height = element.offsetHeight;
      if (!origin.width || !origin.height) return;
      const scaleX = width / origin.width;
      const scaleY = height / origin.height;
      const x = (value: number) => (value - origin.left) * scaleX;
      const y = (value: number) => (value - origin.top) * scaleY;
      const bounds = new Map<string, DiagramNodeBounds>();
      for (const item of items) {
        const node = item.getBoundingClientRect();
        const artwork =
          item
            .querySelector("[data-diagram-artwork]")
            ?.getBoundingClientRect() ?? node;
        bounds.set(item.dataset.diagramNode!, {
          top: y(node.top),
          bottom: y(node.bottom),
          center: {
            x: x((artwork.left + artwork.right) / 2),
            y: y((artwork.top + artwork.bottom) / 2),
          },
          artworkLeft: x(artwork.left),
          artworkRight: x(artwork.right),
        });
      }
      setLayout({ width, height, bounds });
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [grid, nodes]);
  return layout;
}

function DiagramGraph({
  nodes,
  connections,
  activeConnectionId,
  progress = 1,
}: Props) {
  const grid = useRef<HTMLUListElement>(null);
  const layout = useDiagramBounds(grid, nodes);
  const nodeIndex = useMemo(
    () => new Map(nodes.map((node, index) => [node.id, { node, index }])),
    [nodes],
  );

  return (
    <Box sx={{ position: "relative" }}>
      {layout && connections.length > 0 && (
        <Box
          component="svg"
          aria-label="Connections"
          role="group"
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          sx={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            overflow: "visible",
            pointerEvents: "none",
          }}
        >
          {connections.map((connection) => {
            const source = layout.bounds.get(connection.from);
            const target = layout.bounds.get(connection.to);
            if (!source || !target) return null;
            const from = nodeIndex.get(connection.from)!;
            const to = nodeIndex.get(connection.to)!;
            const path = connectionPath(
              source,
              target,
              Math.abs(from.index - to.index) > 1,
              layout.width,
            );
            const active = connection.id === activeConnectionId;
            const middle = path.pointAt(0.5);
            const request =
              active && progress < 1 ? path.pointAt(progress) : null;
            const labelOnLeft =
              !path.horizontal && middle.x > layout.width / 2 + 20;
            return (
              <g
                key={connection.id}
                data-active={active || undefined}
                role="img"
                aria-label={`${nodeName(from.node)} to ${nodeName(to.node)}${connection.label ? `: ${connection.label}` : ""}`}
              >
                <path
                  d={path.d}
                  fill="none"
                  stroke="#c5cdd7"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                />
                {connection.label && (
                  <Box
                    component="text"
                    x={middle.x + (path.horizontal ? 0 : labelOnLeft ? -8 : 8)}
                    y={middle.y - (path.horizontal ? 10 : 4)}
                    textAnchor={
                      path.horizontal ? "middle" : labelOnLeft ? "end" : "start"
                    }
                    sx={{
                      fill: (theme) => theme.palette.text.secondary,
                      fontSize: 11,
                      fontWeight: active ? 700 : 500,
                      stroke: (theme) => theme.palette.background.default,
                      strokeWidth: 4,
                      strokeLinejoin: "round",
                      paintOrder: "stroke",
                    }}
                  >
                    {connection.label}
                  </Box>
                )}
                {request && (
                  <Box
                    component="circle"
                    data-test="technical-diagram-request"
                    cx={request.x}
                    cy={request.y}
                    r={5.5}
                    sx={{
                      fill: (theme) => theme.palette.primary.main,
                      stroke: (theme) => theme.palette.background.paper,
                      strokeWidth: 1.5,
                    }}
                  />
                )}
              </g>
            );
          })}
        </Box>
      )}
      <Box
        component="ul"
        ref={grid}
        sx={{
          position: "relative",
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr)",
          gap: "38px 14px",
          px: 0,
          pt: 2,
          pb: 1,
          m: 0,
          alignItems: "start",
          "@container (min-width: 560px)": {
            gridTemplateColumns: `repeat(${nodes.length}, minmax(0, 1fr))`,
            pt: 3,
          },
        }}
      >
        {nodes.map((node) => (
          <DiagramNode key={node.id} node={node} />
        ))}
      </Box>
    </Box>
  );
}

export function TechnicalDiagram({
  title,
  nodes,
  connections,
  activeConnectionId,
  progress,
}: Props) {
  const { errors, warnings } = useMemo(
    () => validateTechnicalDiagram({ title, nodes, connections }),
    [title, nodes, connections],
  );
  useEffect(() => {
    for (const message of [...errors, ...warnings])
      console.warn(`TechnicalDiagram: ${message}`);
  }, [errors, warnings]);

  if (errors.length)
    return (
      <Typography role="status">Diagram unavailable. {errors[0]}</Typography>
    );
  return (
    <Box
      component="figure"
      data-test="technical-diagram"
      sx={{
        containerType: "inline-size",
        width: "100%",
        minWidth: 0,
        m: 0,
        color: "text.primary",
      }}
    >
      {title && (
        <Typography
          component="figcaption"
          sx={{
            textAlign: "center",
            mb: 0.5,
            fontSize: "clamp(1rem, 3.4cqi, 1.85rem)",
            fontWeight: 800,
            overflowWrap: "anywhere",
          }}
        >
          {title}
        </Typography>
      )}
      <DiagramGraph
        nodes={nodes}
        connections={connections}
        activeConnectionId={activeConnectionId}
        progress={progress}
      />
    </Box>
  );
}
