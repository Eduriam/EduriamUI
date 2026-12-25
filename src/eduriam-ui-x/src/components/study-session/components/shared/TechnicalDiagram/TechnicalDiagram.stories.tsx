import type { Meta, StoryObj } from "@storybook/react";
import { expect, waitFor, within } from "storybook/test";

import { TechnicalDiagram } from "./TechnicalDiagram";

const meta = {
  title: "x/study-session/TechnicalDiagram",
  component: TechnicalDiagram,
} satisfies Meta<typeof TechnicalDiagram>;
export default meta;
type Story = StoryObj<typeof meta>;

export const PortraitSchema: Story = {
  decorators: [
    (Story) => (
      <div style={{ width: 280 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    title: "Customers and orders",
    nodes: [
      {
        id: "customers",
        label: "customers",
        illustration: "database",
        fields: [{ name: "id", dataType: "INTEGER", key: "PK" }],
      },
      {
        id: "orders",
        label: "orders",
        illustration: "database",
        fields: [{ name: "customer_id", dataType: "INTEGER", key: "FK" }],
      },
    ],
    connections: [
      {
        id: "join",
        from: "orders",
        to: "customers",
        label: "customer_id → id",
      },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const diagram = canvasElement.querySelector(
      "[data-test=technical-diagram]",
    )!;
    await expect(canvas.getByText("INTEGER · FK")).toBeVisible();
    await waitFor(() =>
      expect(canvas.getByText("customer_id → id")).toBeVisible(),
    );
    await expect(diagram.scrollWidth).toBeLessThanOrEqual(diagram.clientWidth);
  },
};

export const InvalidConnection: Story = {
  args: {
    nodes: [{ id: "api", label: "API" }],
    connections: [{ id: "invalid", from: "api", to: "missing" }],
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("status")).toHaveTextContent(
      "references a missing node",
    );
  },
};

export const SingleNode: Story = {
  args: {
    nodes: [
      {
        id: "container",
        label: "Application container",
        illustration: "container",
      },
    ],
    connections: [],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Application container")).toBeVisible();
    await expect(
      canvas.queryByRole("group", { name: "Connections" }),
    ).toBeNull();
  },
};

export const ServiceTopology: Story = {
  decorators: [
    (Story) => (
      <div style={{ width: "min(94vw, 840px)", padding: "24px" }}>
        <Story />
      </div>
    ),
  ],
  args: {
    title: "From the browser to the database",
    nodes: [
      { id: "browser", label: "Web browser", illustration: "web-browser" },
      { id: "router", label: "Load balancer", illustration: "load-balancer" },
      { id: "server", label: "Order service", illustration: "server" },
      { id: "database", illustration: "database" },
    ],
    connections: [
      { id: "request", from: "browser", to: "router", label: "HTTPS" },
      { id: "route", from: "router", to: "server", label: "Forward request" },
      { id: "sql", from: "server", to: "database", label: "SQL query" },
    ],
    activeConnectionId: "route",
    progress: 0.6,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const connections = await canvas.findByRole("group", {
      name: "Connections",
    });
    await expect(within(connections).getAllByRole("img").length).toBe(3);
    await expect(canvas.getByRole("img", { name: /^Database$/ })).toBeVisible();
    await expect(connections.querySelector("path")).toHaveAttribute(
      "stroke",
      "#c5cdd7",
    );
    await expect(connections.querySelector("circle")).toHaveAttribute(
      "r",
      "5.5",
    );
  },
};
