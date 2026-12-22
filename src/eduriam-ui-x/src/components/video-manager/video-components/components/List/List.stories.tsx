import { theme } from "@eduriam/ui-core";
import { Player } from "@remotion/player";
import type { Meta, StoryObj } from "@storybook/react";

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
