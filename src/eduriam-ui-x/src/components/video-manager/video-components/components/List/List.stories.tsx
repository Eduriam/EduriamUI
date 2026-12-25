import { theme } from "@eduriam/ui-core";
import { Player } from "@remotion/player";
import type { Meta, StoryObj } from "@storybook/react";
import { expect, waitFor, within } from "storybook/test";

import { type IList, List } from "./List";

const StoryComposition = ({ comp }: { comp: IList }) => <List comp={comp} />;

const meta: Meta<typeof List> = {
  title: "x/video-manager/video-components/List",
  component: List,
  render: (args) => (
    <Player
      component={StoryComposition}
      inputProps={{ comp: args.comp }}
      durationInFrames={300}
      fps={30}
      compositionWidth={1920}
      compositionHeight={1080}
      controls
      style={{ width: "100%", height: "100%" }}
      acknowledgeRemotionLicense={true}
    />
  ),
  decorators: [
    (Story) => (
      <div
        style={{
          width: "100%",
          aspectRatio: "1920/1080",
          position: "relative",
          overflow: "hidden",
          background: theme.palette.background.paper,
        }}
      >
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof List>;

export const Unordered: Story = {
  args: {
    comp: {
      id: "l1",
      type: "LIST",
      startTime: 0,
      column: "first",
      ordered: false,
      items: [
        { id: "i1", text: "Declarative video creation", startTime: 0 },
        { id: "i2", text: "React component model", startTime: 1200 },
        { id: "i3", text: "Programmatic rendering", startTime: 2400 },
      ],
    },
  },
};

export const Ordered: Story = {
  args: {
    comp: {
      id: "l2",
      type: "LIST",
      startTime: 0,
      column: "first",
      ordered: true,
      items: [
        { id: "s1", text: "Install Remotion", startTime: 0 },
        { id: "s2", text: "Create a composition", startTime: 1000 },
        { id: "s3", text: "Render the video", startTime: 2200 },
      ],
    },
  },
};

export const PortraitTimedReveal: Story = {
  args: {
    comp: {
      id: "portrait-list",
      type: "LIST",
      startTime: 0,
      column: "first",
      ordered: true,
      items: [
        { id: "one", text: "Connect the client to the load balancer" },
        {
          id: "two",
          text: "Forward the request to a healthy service",
          startTime: 1200,
        },
        { id: "three", text: "Return the response", startTime: 3000 },
      ],
    },
  },
  render: ({ comp }) => (
    <Player
      component={StoryComposition}
      inputProps={{ comp }}
      initialFrame={50}
      durationInFrames={150}
      fps={30}
      compositionWidth={300}
      compositionHeight={560}
      style={{ width: 300 }}
      acknowledgeRemotionLicense
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() =>
      expect(
        canvas.getByText("Forward the request to a healthy service"),
      ).toBeVisible(),
    );
    await expect(canvas.queryByText("Return the response")).toBeNull();
    const line = canvas.getByText("Forward the request to a healthy service");
    await expect(line.getBoundingClientRect().width).toBeLessThanOrEqual(300);
  },
};
