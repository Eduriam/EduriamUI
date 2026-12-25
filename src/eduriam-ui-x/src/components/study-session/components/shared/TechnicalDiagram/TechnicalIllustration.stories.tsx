import type { Meta, StoryObj } from "@storybook/react";
import { expect, waitFor, within } from "storybook/test";

import { TechnicalIllustration } from "./TechnicalIllustration";
import { technicalIllustrationIds } from "./contract";
import { technicalIllustrations } from "./technicalIllustrations";

const meta = {
  title: "x/study-session/TechnicalIllustration",
  component: TechnicalIllustration,
  args: { illustration: "server", label: "Order service" },
  argTypes: {
    illustration: { control: "select", options: technicalIllustrationIds },
  },
} satisfies Meta<typeof TechnicalIllustration>;
export default meta;
type Story = StoryObj<typeof meta>;

export const WithLabel: Story = {
  render: (args) => (
    <div style={{ width: 192 }}>
      <TechnicalIllustration {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const figure = within(canvasElement).getByRole("figure");
    const image = figure.querySelector("img")!;
    const label = within(figure).getByText("Order service");
    await waitFor(() => expect(image.naturalWidth).toBeGreaterThan(0));
    await expect(label.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      image.getBoundingClientRect().bottom,
    );
  },
};

export const Catalog: Story = {
  render: () => (
    <div
      style={{
        display: "grid",
        gap: 20,
        gridTemplateColumns: "repeat(auto-fit, minmax(128px, 1fr))",
        maxWidth: 850,
      }}
    >
      {technicalIllustrationIds.map((id) => (
        <TechnicalIllustration
          key={id}
          illustration={id}
          label={technicalIllustrations[id].label}
        />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const figures = within(canvasElement).getAllByRole("figure");
    await expect(figures.length).toBe(technicalIllustrationIds.length);
    await waitFor(() =>
      expect(
        figures.every(
          (figure) => (figure.querySelector("img")?.naturalWidth ?? 0) > 0,
        ),
      ).toBe(true),
    );
  },
};

export const WithoutLabel: Story = {
  args: { illustration: "mobile", label: undefined },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("img", { name: "Mobile device" }),
    ).toBeVisible();
  },
};
