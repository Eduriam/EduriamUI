import { theme } from "@eduriam/ui-core";
import { Player } from "@remotion/player";
import type { Meta, StoryObj } from "@storybook/react";

import { type IVideo, Video } from "./Video";

const StoryComposition = ({ comp }: { comp: IVideo }) => <Video comp={comp} />;

const meta: Meta<typeof Video> = {
  title: "x/video-manager/video-components/Video",
  component: Video,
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
type Story = StoryObj<typeof Video>;

const defaultComp = {
  id: "v1",
  type: "VIDEO" as const,
  startTime: 0,
  column: "first" as const,
  url: "https://www.w3schools.com/html/mov_bbb.mp4",
};

export const Small: Story = {
  args: {
    comp: { ...defaultComp, size: "SMALL" },
  },
};

export const Medium: Story = {
  args: {
    comp: { ...defaultComp, size: "MEDIUM" },
  },
};

export const Large: Story = {
  args: {
    comp: { ...defaultComp, size: "LARGE" },
  },
};
