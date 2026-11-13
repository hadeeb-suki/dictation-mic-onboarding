import { createMemo, createSignal, Show } from "solid-js";
import { CompletedStep } from "../components/CompletedStep.tsx";
import { ConnectDevice } from "../components/ConnectDevice.tsx";
import { ExportStep } from "../components/ExportStep.tsx";
import { RecordButtons } from "../components/RecordButtons.tsx";
import type { LoggedEvent } from "../domain/Hid.ts";

function Flow() {
  const [uniqueId, setUniqueId] = createSignal(1);
  const [devices, setDevices] = createSignal<HIDDevice[]>([]);
  const [events, setEvents] = createSignal<LoggedEvent[]>([]);
  const [captureDone, setCaptureDone] = createSignal(false);

  const hasDevice = createMemo(() => devices().length > 0);
  const currentStep = createMemo(() => (!hasDevice() ? 1 : captureDone() ? 3 : 2));
  const stepClass = (step: number) => (currentStep() >= step ? "step step-primary" : "step");

  const resetCapture = () => {
    setEvents([]);
    setCaptureDone(false);
    setUniqueId((x) => x + 1);
  };

  return (
    <div class="mx-auto flex h-full max-w-3xl flex-col gap-6 overflow-y-auto bg-base-100 p-6 md:p-10">
      <div>
        <h1 class="mb-2 text-2xl font-bold">Dictation device setup</h1>
        <p class="text-base-content/70 text-base leading-relaxed">
          Connect a microphone or dictation device, press each physical button in order, then
          download a JSON log of every HID report.
        </p>
      </div>
      <div
        role="alert"
        class="alert alert-info alert-soft alert-vertical items-start text-left sm:alert-horizontal sm:items-center"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          class="h-6 w-6 shrink-0 stroke-current"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M13 10V3L4 14h7v7l9-11h-7z"
          />
        </svg>
        <div class="flex-1">
          <h3 class="font-semibold">Already have your device plugged in?</h3>
          <div class="text-sm">
            Open the playground to check whether it already works — or continue with the setup steps
            below.
          </div>
        </div>
        <a href="/playground" class="btn btn-primary shrink-0">
          Try the playground →
        </a>
      </div>
      <ul class="steps w-full">
        <li class={stepClass(1)}>Connect</li>
        <li class={stepClass(2)}>Capture buttons</li>
        <li class={stepClass(3)}>Export</li>
      </ul>

      <Show
        when={devices()[0]}
        fallback={<ConnectDevice onConnect={(picked) => setDevices(picked)} />}
      >
        {(device) => (
          <CompletedStep
            title="Step 1 — Device connected"
            summary={
              <>
                Connected to <strong>{device().productName}</strong>.
              </>
            }
          />
        )}
      </Show>

      <Show when={hasDevice()}>
        <Show
          when={!captureDone() ? uniqueId() : false}
          keyed
          fallback={
            <CompletedStep
              title="Step 2 — Recording done"
              summary={<>Recording done. Export the log to continue.</>}
            />
          }
        >
          {(_) => (
            <RecordButtons
              devices={devices()}
              events={events()}
              onNewEvent={(entry) => setEvents((prev) => [...prev, entry])}
              onCaptureDone={() => setCaptureDone(true)}
            />
          )}
        </Show>
      </Show>

      <Show when={captureDone()}>
        <ExportStep devices={devices()} events={events()} />
      </Show>

      <Show when={hasDevice()}>
        <div class="flex flex-wrap gap-3">
          <button
            type="button"
            class="btn btn-outline"
            onClick={() => {
              setDevices([]);
              resetCapture();
            }}
          >
            Connect a different device
          </button>
          <button type="button" class="btn btn-outline" onClick={() => resetCapture()}>
            Start button capture over
          </button>
        </div>
      </Show>
    </div>
  );
}

function UnsupportedBrowser() {
  return (
    <div class="mx-auto max-w-2xl p-8">
      <div
        role="alert"
        class="alert alert-error alert-vertical items-start text-left sm:alert-horizontal"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-6 w-6 shrink-0 stroke-current"
          fill="none"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <div>
          <h3 class="font-bold">Browser not supported</h3>
          <div class="text-sm">
            This setup tool uses WebHID, which is only available in Google Chrome or Microsoft Edge
            on a desktop computer. Please reopen this page in one of those browsers — it won't run
            in other browsers or embedded views.
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Show when={navigator.hid != null} fallback={<UnsupportedBrowser />}>
      <Flow />
    </Show>
  );
}
