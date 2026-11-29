import { sleep } from "@modules/utils";
import { createStore } from "zustand/vanilla";
import { createJSONStorage } from "zustand/middleware";
import { persist } from "zustand/middleware";
import type { Events } from "./Events";

type Props = {
  key: string;
  url: string;
};
type SendFunction = (event: Events[keyof Events], payload?: Record<string, any>) => void;
type Store<M> = {
  message: M | null;
  setMessage: (mss: Store<M>["message"]) => void;
  isConnected: boolean;
  send: null | SendFunction;
};
type SmartWsConstructor<T> = {
  url: string;
  onChangeConnection: (isConnected: boolean) => void;
  onMessage: (mss: T) => void;
  onSend: (fn: NonNullable<Store<T>["send"]>) => void;
};

export class SmartWs<T> {
  ws: WebSocket;
  private closeNow = false;
  private delay: number;
  readonly url: string;
  private onChangeConnection: SmartWsConstructor<T>["onChangeConnection"];
  private onMessage: SmartWsConstructor<T>["onMessage"];
  private onSend: SmartWsConstructor<T>["onSend"];
  constructor({
    url,
    onChangeConnection: onChangeConection,
    onMessage,
    onSend,
  }: SmartWsConstructor<T>) {
    this.url = url;
    this.onChangeConnection = onChangeConection;
    this.onMessage = onMessage;
    this.delay = 1;
    this.onSend = onSend;
    this.ws = new WebSocket(url);
    this.setup();
  }
  setup() {
    if (!this.onSend) return;
    this.onSend((message, payload) => {
      if (this.ws.readyState !== WebSocket.OPEN)
        return this.ws.addEventListener(
          "open",
          () => this.ws.send(JSON.stringify({ message, ...(payload && { payload }) })),
          { once: true },
        );
      this.ws.send(JSON.stringify({ message, ...(payload && { payload }) }));
    });
    this.ws.onopen = () => {
      this.onChangeConnection(true);
      this.delay = 1;
    };
    this.ws.onclose = () => {
      this.onChangeConnection(false);
      this.delay = this.delay * 2;
      if (this.closeNow) return;
      this.reconnect();
    };
    this.ws.onmessage = (e) => {
      try {
        const mss = JSON.parse(e.data);
        this.onMessage(mss);
      } catch (err) {
        console.error(`Error parsing ${e.data}`);
        console.error(err);
      }
    };
    this.ws.onerror = (e) => {
      console.error("Error in ws connection of:", e);
      this.ws.close();
    };
  }
  async reconnect() {
    console.log(`reconecting after ${this.delay}s`);
    await sleep(this.delay * 1000);
    if (this.closeNow) return;
    this.ws = new WebSocket(this.url);
    this.setup();
  }

  close() {
    this.closeNow = true;
    this.ws.close();
    return this.closeNow;
  }
}

export function createWsConnection<T>({ key, url }: Props) {
  const store = createStore<Store<T>>()(
    persist(
      (set, get) => ({
        isConnected: false,
        message: get()?.message ?? null,
        setMessage: (mss) => set({ message: mss }),
        send: null,
      }),
      {
        name: key,
        storage: createJSONStorage(() => window.localStorage),
        partialize: ({ message }) => message,
      },
    ),
  );
  new SmartWs<T>({
    url,
    onChangeConnection: (isOpen) => store.setState({ isConnected: isOpen }),
    onMessage: store.getState().setMessage,
    onSend: (fn) => {
      store.setState({ send: fn });
    },
  });
  return store;
}
