import { For, Show } from "solid-js";
import {
  buttonNumberPerEvent,
  buttonNumbersInLog,
  deviceIdHex,
  downloadJson,
  type LoggedEvent,
} from "../domain/Hid.ts";

type ExportEvent = {
  time: string;
  hex: string;
};

type ExportData = {
  exportedAt: string;
  deviceId: string;
  deviceName: string;
  vendorId: number;
  productId: number;
  events: ExportEvent[];
};

function toExportEvent(entry: LoggedEvent): ExportEvent {
  return {
    time: new Date(entry.timeStamp).toISOString(),
    hex: entry.hex,
  };
}

function toExportData(args: {
  deviceId: string;
  deviceName: string;
  vendorId: number;
  productId: number;
  events: LoggedEvent[];
}): ExportData {
  return {
    exportedAt: new Date().toISOString(),
    deviceId: args.deviceId,
    deviceName: args.deviceName,
    vendorId: args.vendorId,
    productId: args.productId,
    events: args.events.map(toExportEvent),
  };
}

type ExportStepProps = {
  devices: HIDDevice[];
  events: LoggedEvent[];
};

export function ExportStep(props: ExportStepProps) {
  const device = () => props.devices[0]!;
  const deviceName = () => device().productName;
  const vendorId = () => device().vendorId;
  const productId = () => device().productId;
  const deviceId = () => deviceIdHex(vendorId(), productId());

  const exportData = () =>
    toExportData({
      deviceId: deviceId(),
      deviceName: deviceName(),
      vendorId: vendorId(),
      productId: productId(),
      events: props.events,
    });

  const exportJson = () => JSON.stringify(exportData(), null, 2);
  const buttonNumbers = () => buttonNumbersInLog(props.events);
  const perEvent = () => buttonNumberPerEvent(props.events);
  const safeName = () => deviceName().trim().replace(/\s+/g, "-").toLowerCase();
  const canExport = () => props.events.length > 0;

  const handleExport = () => {
    downloadJson(`${safeName()}-hid-events.json`, exportData());
    alert("Downloaded HID event log JSON.");
  };

  return (
    <section class="card card-border border-primary/50 bg-base-100 animate-step-in">
      <div class="card-body gap-4">
        <h2 class="card-title">Step 3 — Export event log</h2>
        <p class="text-base leading-relaxed">
          All captured HID reports are exported as a single events array (time + hex). Button
          numbers below are UI-only.
        </p>

        <div class="stats stats-vertical shadow sm:stats-horizontal">
          <div class="stat">
            <div class="stat-title">Events</div>
            <div class="stat-value text-primary text-2xl">{props.events.length}</div>
          </div>
          <div class="stat">
            <div class="stat-title">Buttons</div>
            <div class="stat-value text-2xl">{buttonNumbers().length}</div>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="table table-sm">
            <thead>
              <tr>
                <th>Button</th>
                <th>Time</th>
                <th>Hex</th>
              </tr>
            </thead>
            <tbody>
              <Show
                when={props.events.length > 0}
                fallback={
                  <tr>
                    <td colspan={3}>
                      <div role="alert" class="alert alert-warning">
                        <span>No events to export.</span>
                      </div>
                    </td>
                  </tr>
                }
              >
                <For each={props.events}>
                  {(entry, index) => (
                    <tr>
                      <td>{perEvent()[index()] ?? "—"}</td>
                      <td class="text-xs whitespace-nowrap">
                        {new Date(entry.timeStamp).toLocaleTimeString()}
                      </td>
                      <td>
                        <code class="text-xs">{entry.hex}</code>
                      </td>
                    </tr>
                  )}
                </For>
              </Show>
            </tbody>
          </table>
        </div>

        <div class="mockup-code max-h-64 overflow-auto text-xs">
          <pre data-prefix="">
            <code>{exportJson()}</code>
          </pre>
        </div>

        <div class="card-actions">
          <button
            type="button"
            class="btn btn-primary"
            onClick={() => handleExport()}
            disabled={!canExport()}
          >
            Download JSON
          </button>
        </div>
      </div>
    </section>
  );
}
