import type { TechnicalIllustrationId } from "./contract";
import cache from "./illustrations/cache.svg";
import client from "./illustrations/client.svg";
import cloud from "./illustrations/cloud.svg";
import container from "./illustrations/container.svg";
import database from "./illustrations/database.svg";
import gitRepository from "./illustrations/git-repository.svg";
import loadBalancer from "./illustrations/load-balancer.svg";
import mobile from "./illustrations/mobile.svg";
import objectStorage from "./illustrations/object-storage.svg";
import queue from "./illustrations/queue.svg";
import server from "./illustrations/server.svg";
import webBrowser from "./illustrations/web-browser.svg";

export const technicalIllustrations = {
  client: { label: "Desktop client", src: client },
  server: { label: "Server", src: server },
  "load-balancer": { label: "Load balancer", src: loadBalancer },
  database: { label: "Database", src: database },
  container: { label: "Container", src: container },
  "web-browser": { label: "Web browser", src: webBrowser },
  mobile: { label: "Mobile device", src: mobile },
  cloud: { label: "Cloud", src: cloud },
  cache: { label: "Cache", src: cache },
  queue: { label: "Message queue", src: queue },
  "git-repository": { label: "Git repository", src: gitRepository },
  "object-storage": { label: "Object storage", src: objectStorage },
} as const satisfies Record<
  TechnicalIllustrationId,
  { label: string; src: string }
>;
