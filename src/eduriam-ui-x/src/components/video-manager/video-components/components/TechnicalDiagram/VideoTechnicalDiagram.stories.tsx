import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, waitFor, within } from "storybook/test";

import React, { useRef, useState } from "react";

import {
  type VideoPlaybackHandle,
  VideoPlayer,
} from "../../../video-player/VideoPlayer";
import type { VideoDefinition } from "../../../video/VideoDefinition";

const scenes: VideoDefinition["scenes"] = [
  {
    duration: 7500,
    slides: [
      {
        id: "request-path",
        type: "TECHNICAL_DIAGRAM_SLIDE",
        startTime: 0,
        title: "Request path",
        nodes: [
          { id: "client", label: "Client", illustration: "client" },
          { id: "lb", label: "Load balancer", illustration: "load-balancer" },
          { id: "api", label: "API service", illustration: "server" },
        ],
        connections: [
          { id: "request", from: "client", to: "lb", label: "HTTPS request" },
          { id: "route", from: "lb", to: "api", label: "Forward" },
        ],
        steps: [
          { id: "first", startTime: 0, connectionId: "request" },
          { id: "second", startTime: 3000, connectionId: "route" },
        ],
      },
    ],
  },
];

function ResizeAndSeekPlayer() {
  const [portrait, setPortrait] = useState(false);
  const [request, setRequest] = useState<{
    timeMs: number;
    revision: number;
  }>();
  const [frame, setFrame] = useState<number>();
  const playbackRef = useRef<VideoPlaybackHandle>(null);
  const seek = (timeMs: number) =>
    setRequest((previous) => ({
      timeMs,
      revision: (previous?.revision ?? 0) + 1,
    }));
  const videoWidth = portrait ? 300 : 720;
  return (
    <>
      <button onClick={() => setPortrait((current) => !current)}>
        Resize player
      </button>
      <button onClick={() => seek(3500)}>Seek to service</button>
      <button onClick={() => seek(500)}>Seek to client</button>
      <button onClick={() => setFrame(playbackRef.current?.pauseAndGetFrame())}>
        Read frame
      </button>
      <output aria-label="Current frame">{frame}</output>
      <div style={{ width: videoWidth }}>
        <VideoPlayer
          videoDefinition={{
            scenes,
            fps: 30,
            videoWidth,
            videoHeight: portrait ? 560 : 405,
          }}
          playbackRef={playbackRef}
          seekRequest={request}
        />
      </div>
    </>
  );
}

const meta = {
  title: "x/video-manager/video-components/TechnicalDiagram",
  component: ResizeAndSeekPlayer,
} satisfies Meta<typeof ResizeAndSeekPlayer>;
export default meta;
type Story = StoryObj<typeof meta>;

export const ResponsiveFlow: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const activeConnection = () =>
      canvasElement.querySelector("[data-active=true]");
    await waitFor(() =>
      expect(activeConnection()).toHaveTextContent("HTTPS request"),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Seek to service" }),
    );
    await waitFor(() =>
      expect(activeConnection()).toHaveTextContent("Forward"),
    );
    const diagram = canvasElement.querySelector(
      "[data-test=technical-diagram]",
    )!;
    const packet = () =>
      diagram.querySelector("circle[data-test=technical-diagram-request]");
    await expect(packet()).toBeInTheDocument();
    const wideX = packet()?.getAttribute("cx");
    await userEvent.click(
      canvas.getByRole("button", { name: "Resize player" }),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Read frame" }));
    await expect(canvas.getByLabelText("Current frame")).toHaveTextContent(
      "105",
    );
    await expect(
      canvasElement.querySelector("[data-test=technical-diagram]"),
    ).toBe(diagram);
    await waitFor(() => expect(packet()?.getAttribute("cx")).not.toBe(wideX));
    await expect(activeConnection()).toHaveTextContent("Forward");
    await expect(diagram.scrollWidth).toBeLessThanOrEqual(diagram.clientWidth);
    await userEvent.click(
      canvas.getByRole("button", { name: "Seek to client" }),
    );
    await waitFor(() =>
      expect(activeConnection()).toHaveTextContent("HTTPS request"),
    );
    await expect(packet()).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: /^Play$/ }));
    await userEvent.click(
      canvas.getByRole("button", { name: "Resize player" }),
    );
    const progress = canvas.getByRole("progressbar");
    await waitFor(() =>
      expect(Number(progress.getAttribute("aria-valuenow"))).toBeGreaterThan(
        10,
      ),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Read frame" }));
    await expect(
      Number(canvas.getByLabelText("Current frame").textContent),
    ).toBeGreaterThan(22);
  },
};
