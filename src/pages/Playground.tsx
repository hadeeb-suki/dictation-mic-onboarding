import { createEffect, createSignal, For, Show } from "solid-js";
import { MicLayoutPreview } from "../components/MicLayoutPreview.tsx";
import { supportedHidDevices, type DeviceInfo } from "../domain/Config.ts";
import { bufferToHex, deviceIdHex } from "../domain/Hid.ts";
import { getWithoutBadgeButtons, isNumberPressed, pressedNumbers } from "../domain/HidDecode.ts";

type Connection = {
  device: HIDDevice;
  config: DeviceInfo;
  deviceId: string;
};

type Action = "pressed" | "released";

function actionLabel(action: Action): string {
  return action === "pressed" ? "pressed" : "released";
}

type LogEntry = {
  id: number;
  time: string;
  buttonNumber: number;
  buttonLabel: string;
  action: Action;
  hex: string;
};

const maxLogEntries = 200;

const deviceFilters: HIDDeviceFilter[] = supportedHidDevices.map((device) => {
  const filter: HIDDeviceFilter = {
    vendorId: device.vendorId,
    productId: device.productId,
  };
  if (device.usagePage !== undefined) {
    filter.usagePage = device.usagePage;
  }
  return filter;
});

function matchConfig(device: HIDDevice): DeviceInfo | undefined {
  return supportedHidDevices.find((config) => {
    if (config.vendorId !== device.vendorId || config.productId !== device.productId) {
      return false;
    }
    if (config.usagePage === undefined) return true;
    return device.collections.some((collection) => collection.usagePage === config.usagePage);
  });
}

function toHex(value: number): string {
  return "0x" + value.toString(16).padStart(2, "0");
}

function UnsupportedBrowser() {
  return (
    <div class="mx-auto max-w-2xl p-8">
      <div
        role="alert"
        class="alert alert-error alert-vertical items-start text-left sm:alert-horizontal"
      >
        <div>
          <h3 class="font-bold">Browser not supported</h3>
          <div class="text-sm">
            This playground uses WebHID, which is only available in Google Chrome or Microsoft Edge
            on a desktop computer.
          </div>
          <a href="/" class="link mt-2 inline-block text-sm">
            ← Back to device setup
          </a>
        </div>
      </div>
    </div>
  );
}

function Inner() {
  const [connection, setConnection] = createSignal<Connection>();
  const [isConnecting, setIsConnecting] = createSignal(false);
  const [statusMessage, setStatusMessage] = createSignal<string>();
  const [logs, setLogs] = createSignal<LogEntry[]>([]);
  const [pressed, setPressed] = createSignal<number[]>([]);

  let logId = 0;

  const displayName = (conn: Connection) => conn.device.productName;

  const connect = async () => {
    setStatusMessage(undefined);
    setIsConnecting(true);

    try {
      const picked = await navigator.hid.requestDevice({ filters: deviceFilters });
      const device = picked.at(0);

      if (!device) {
        setStatusMessage(
          "No device was selected. Click Connect device again whenever you're ready.",
        );
        return;
      }

      const config = matchConfig(device);
      if (!config) {
        setStatusMessage(`${device.productName} isn't one of the supported devices.`);
        return;
      }

      if (!device.opened) {
        try {
          await device.open();
        } catch (error) {
          const message = error instanceof Error ? error.message : "Unknown error";
          setStatusMessage(`Could not open the device: ${message}`);
          return;
        }
      }

      setPressed([]);
      setConnection({
        device,
        config,
        deviceId: deviceIdHex(config.vendorId, config.productId),
      });
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnect = async () => {
    const conn = connection();
    if (!conn) return;
    setConnection(undefined);
    setPressed([]);
    if (conn.device.opened) {
      try {
        await conn.device.close();
      } catch {
        // ignore
      }
    }
  };

  createEffect(
    () => connection(),
    (conn) => {
      if (!conn) return;

      const { device, config } = conn;
      const layout = config.layout;
      const abortController = new AbortController();
      let previousPressed: number[] = [];

      device.addEventListener(
        "inputreport",
        (event) => {
          const buttonValue = config.getInputBitmask(event.data);
          if (buttonValue === null) return;

          const currentPressed = pressedNumbers(layout, buttonValue);
          const hex = bufferToHex(new Uint8Array(event.data.buffer));
          const time = new Date().toLocaleTimeString();
          const transitions: LogEntry[] = [];

          for (const button of getWithoutBadgeButtons(layout)) {
            const nowOn = isNumberPressed(currentPressed, button.number);
            const wasOn = isNumberPressed(previousPressed, button.number);
            if (nowOn !== wasOn) {
              const id = logId++;
              transitions.push({
                id,
                time,
                buttonNumber: button.number,
                buttonLabel: button.label,
                action: nowOn ? "pressed" : "released",
                hex,
              });
            }
          }

          previousPressed = currentPressed;
          setPressed(currentPressed);

          if (transitions.length > 0) {
            setLogs((previous) =>
              [...transitions.toReversed(), ...previous].slice(0, maxLogEntries),
            );
          }
        },
        { passive: true, signal: abortController.signal },
      );

      return () => abortController.abort();
    },
  );

  createEffect(
    () => connection(),
    (conn) => {
      if (!conn) return;

      const abortController = new AbortController();

      navigator.hid.addEventListener(
        "disconnect",
        (event) => {
          if (event.device === conn.device) {
            setConnection(undefined);
            setPressed([]);
            setStatusMessage(`${displayName(conn)} was disconnected.`);
          }
        },
        { passive: true, signal: abortController.signal },
      );

      return () => abortController.abort();
    },
  );

  createEffect(
    () => connection(),
    (conn) => {
      return () => {
        if (conn?.device.opened) {
          void conn.device.close().catch(() => {});
        }
      };
    },
  );

  const isConnected = () => connection() !== undefined;

  return (
    <div class="mx-auto flex h-full max-w-3xl flex-col gap-6 overflow-y-auto bg-base-100 p-6 md:p-10">
      <div class="flex flex-col gap-2">
        <a href="/" class="link link-hover text-sm w-fit">
          ← Back to device setup
        </a>
        <h1 class="mb-1 text-2xl font-bold">Button playground</h1>
        <p class="text-base-content/70 text-base leading-relaxed">
          Connect a device and press its buttons. Numbers on the mic light up when pressed, and each
          press/release is logged below.
        </p>
      </div>
      <section class="card card-border bg-base-100">
        <div class="card-body gap-4">
          <Show
            when={connection()}
            fallback={
              <>
                <h2 class="card-title">Connect a device</h2>
                <p class="text-base-content/70 text-sm leading-relaxed">
                  Click <strong>Connect device</strong> and pick your device from the browser
                  prompt.
                  <br />
                  Supported devices:
                </p>
                <ul class="text-base-content/70 list-disc pl-5 text-sm">
                  <For each={supportedHidDevices}>{(device) => <li>{device.deviceName}</li>}</For>
                </ul>
              </>
            }
          >
            {(conn) => (
              <>
                <h2 class="card-title">
                  {displayName(conn())}
                  <span class="badge badge-success badge-sm">Connected</span>
                </h2>
                <div class="text-base-content/70 grid grid-cols-2 gap-x-6 gap-y-1 text-xs sm:grid-cols-3">
                  <span>Config: {conn().config.deviceName}</span>
                  <span>Device id: {conn().deviceId}</span>
                  <span>Vendor: {toHex(conn().config.vendorId)}</span>
                  <span>Product: {toHex(conn().config.productId)}</span>
                  <span>
                    Usage page:{" "}
                    {(() => {
                      const page = conn().config.usagePage;
                      return page !== undefined ? toHex(page) : "any";
                    })()}
                  </span>
                </div>
                <MicLayoutPreview layout={conn().config.layout} pressedNumbers={pressed()} />
              </>
            )}
          </Show>
          <Show when={statusMessage()}>
            {(msg) => (
              <div role="alert" class="alert alert-info">
                <span>{msg()}</span>
              </div>
            )}
          </Show>
          <div class="card-actions">
            <Show
              when={isConnected()}
              fallback={
                <button
                  type="button"
                  class="btn btn-primary"
                  disabled={isConnecting()}
                  onClick={() => void connect()}
                >
                  <Show when={isConnecting()} fallback="Connect device">
                    <span class="loading loading-spinner loading-sm" />
                    Connecting…
                  </Show>
                </button>
              }
            >
              <button type="button" class="btn btn-outline" onClick={() => void disconnect()}>
                Disconnect
              </button>
            </Show>
          </div>
        </div>
      </section>
      <section class="card card-border bg-base-100">
        <div class="card-body gap-4">
          <div class="flex items-center justify-between gap-2">
            <h2 class="card-title">Button log</h2>
            <div class="flex items-center gap-3">
              <span class={isConnected() ? "badge badge-success" : "badge badge-ghost"}>
                <Show when={connection()} fallback="Not connected">
                  {(conn) => `Connected — ${displayName(conn())}`}
                </Show>
              </span>
              <button
                type="button"
                class="btn btn-ghost btn-sm"
                disabled={logs().length === 0}
                onClick={() => setLogs([])}
              >
                Clear
              </button>
            </div>
          </div>
          <div class="mockup-code max-h-96 overflow-auto text-xs">
            <Show
              when={logs().length > 0}
              fallback={
                <pre data-prefix="…">
                  <code>
                    {isConnected()
                      ? "Waiting for button presses…"
                      : "Connect a device to start logging."}
                  </code>
                </pre>
              }
            >
              <For each={logs()}>
                {(entry) => (
                  <pre
                    data-prefix={entry.action === "pressed" ? "▼" : "▲"}
                    class={{ "text-success": entry.action === "pressed" }}
                  >
                    <code>
                      {`${entry.time}  #${entry.buttonNumber} ${entry.buttonLabel} ${actionLabel(entry.action)}  ·  ${entry.hex}`}
                    </code>
                  </pre>
                )}
              </For>
            </Show>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function Playground() {
  return (
    <Show when={navigator.hid != null} fallback={<UnsupportedBrowser />}>
      <Inner />
    </Show>
  );
}
