import { env } from "@modules/config";
import { createWsConnection } from "./helper";

export const events_store = createWsConnection<{ event: string; payload?: any }>({
  url: `${env.BASE_WS}/ws`,
  key: "events",
});
