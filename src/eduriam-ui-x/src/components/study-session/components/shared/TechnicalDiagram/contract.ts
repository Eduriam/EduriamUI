export type TechnicalIllustrationId =
  | "client"
  | "server"
  | "load-balancer"
  | "database"
  | "container"
  | "web-browser"
  | "mobile"
  | "cloud"
  | "cache"
  | "queue"
  | "git-repository"
  | "object-storage";

export interface TechnicalField {
  name: string;
  dataType: string;
  key?: "PK" | "FK";
}

export interface TechnicalNode {
  id: string;
  label?: string;
  illustration?: TechnicalIllustrationId;
  fields?: TechnicalField[];
}

export interface TechnicalConnection {
  id: string;
  from: string;
  to: string;
  label?: string;
}

export interface TechnicalDiagramData {
  title?: string;
  nodes: TechnicalNode[];
  connections: TechnicalConnection[];
}

export const technicalIllustrationIds: readonly TechnicalIllustrationId[] = [
  "client",
  "server",
  "load-balancer",
  "database",
  "container",
  "web-browser",
  "mobile",
  "cloud",
  "cache",
  "queue",
  "git-repository",
  "object-storage",
];

const object = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const text = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

export function validateTechnicalDiagram(value: unknown): {
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (
    !object(value) ||
    !Array.isArray(value.nodes) ||
    !Array.isArray(value.connections)
  ) {
    return { errors: ["Provide nodes and connections arrays."], warnings };
  }
  if (value.title !== undefined && !text(value.title))
    errors.push("The title must be text.");
  if (text(value.title) && value.title.length > 50)
    warnings.push("Keep the title to 50 characters.");
  if (!value.nodes.length) errors.push("Add at least one node.");
  if (value.nodes.length > 4)
    warnings.push("Use four or fewer nodes for comfortable lesson playback.");

  const nodeIds = new Set<string>();
  for (const node of value.nodes) {
    if (!object(node) || !text(node.id)) {
      errors.push("Every node needs a nonempty ID.");
      continue;
    }
    if (nodeIds.has(node.id)) errors.push(`Duplicate node ID: ${node.id}`);
    nodeIds.add(node.id);
    if (node.label !== undefined && !text(node.label))
      errors.push(`Node ${node.id} has an invalid label.`);
    if (node.label === undefined && node.illustration === undefined)
      errors.push(`Node ${node.id} needs a label or illustration.`);
    if (text(node.label) && node.label.length > 28)
      warnings.push(`Shorten the label for ${node.id} to 28 characters.`);
    if (
      node.illustration !== undefined &&
      !technicalIllustrationIds.some((id) => id === node.illustration)
    ) {
      errors.push(`Unknown illustration on ${node.id}`);
    }
    if (
      node.fields !== undefined &&
      (!Array.isArray(node.fields) ||
        node.fields.some(
          (field) =>
            !object(field) ||
            !text(field.name) ||
            !text(field.dataType) ||
            (field.key !== undefined &&
              field.key !== "PK" &&
              field.key !== "FK"),
        ))
    ) {
      errors.push(
        `Each field on ${node.id} needs a name, type, and optional PK or FK.`,
      );
    }
    if (Array.isArray(node.fields) && node.fields.length > 5)
      warnings.push(`Show up to five fields on ${node.id}.`);
  }

  const connectionIds = new Set<string>();
  for (const connection of value.connections) {
    if (
      !object(connection) ||
      !text(connection.id) ||
      !text(connection.from) ||
      !text(connection.to)
    ) {
      errors.push("Every connection needs an ID and two node IDs.");
      continue;
    }
    if (connectionIds.has(connection.id))
      errors.push(`Duplicate connection ID: ${connection.id}`);
    connectionIds.add(connection.id);
    if (!nodeIds.has(connection.from) || !nodeIds.has(connection.to)) {
      errors.push(`Connection ${connection.id} references a missing node.`);
    }
    if (connection.label !== undefined && !text(connection.label))
      errors.push("Connection labels must be text.");
  }
  return { errors, warnings };
}
