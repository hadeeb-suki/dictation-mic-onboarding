import { createEffect, createMemo, For, Show } from "solid-js";
import type { LoggedEvent } from "../domain/Hid.ts";
import { eventToHex, eventUsagePage } from "../domain/Hid.ts";
import { CompletedStep } from "./CompletedStep.tsx";

function parseEvents(events: LoggedEvent[]) {
  // Remove duplicate events: eg Philips mics send two events for each button press.
  const filteredEvents = events.filter((event, index) => {
    const previous = events[index - 1];
    return !previous || previous.hex !== event.hex;
  });

  const map = new Map<number, LoggedEvent[]>();
  const uniqueBuffers = new Map<string, LoggedEvent>();

  for (const event of filteredEvents) {
    if (uniqueBuffers.has(event.hex)) continue;
    uniqueBuffers.set(event.hex, event);
    if (uniqueBuffers.size === 2) {
      const buttonNumber = map.size + 1;
      map.set(buttonNumber, [...uniqueBuffers.values()]);
      uniqueBuffers.clear();
    }
  }

  const nextButton = map.size + 1;
  const pending = [...uniqueBuffers.values()];
  return { map, nextButton, pending };
}

type RecordButtonsProps = {
  devices: HIDDevice[];
  events: LoggedEvent[];
  onNewEvent: (entry: LoggedEvent) => void;
  onCaptureDone: () => void;
};

export function RecordButtons(props: RecordButtonsProps) {
  createEffect(
    () => props.devices,
    (devices) => {
      for (const device of devices) {
        void device.open().catch(() => {});
      }

      const abortController = new AbortController();

      for (const device of devices) {
        device.addEventListener(
          "inputreport",
          (event) => {
            props.onNewEvent({
              timeStamp: performance.timeOrigin + event.timeStamp,
              hex: eventToHex(event),
              usagePage: eventUsagePage(event),
            });
          },
          { signal: abortController.signal },
        );
      }

      return () => {
        abortController.abort();
        for (const device of devices) {
          void device.close().catch(() => {});
        }
      };
    },
  );

  const parsed = createMemo(() => parseEvents(props.events));
  const completedButtons = createMemo(() => [...parsed().map.keys()]);
  const noEventsYet = createMemo(() => parsed().map.size === 0 && parsed().pending.length === 0);

  let nextButtonEl: HTMLDivElement | undefined;

  createEffect(
    () => parsed().nextButton,
    () => {
      nextButtonEl?.scrollIntoView();
    },
  );

  return (
    <section class="card card-border border-primary/50 bg-base-100 animate-step-in">
      <div class="card-body gap-4">
        <h2 class="card-title">
          Step 2 — Capture buttons
          <span class="badge badge-primary badge-soft">
            Listening
            <span class="status status-primary animate-pulse" />
          </span>
        </h2>

        <p class="text-base leading-relaxed">Press and release each button in order</p>

        <Show
          when={!noEventsYet()}
          fallback={
            <div class="mockup-code text-xs">
              <pre data-prefix="…">
                <code>No presses yet — press a button on the device.</code>
              </pre>
            </div>
          }
        >
          <ul class="list rounded-box bg-base-200">
            <For each={completedButtons()}>
              {(buttonNumber) => (
                <CompletedStep title={`Button ${buttonNumber}`} summary="Recorded button press" />
              )}
            </For>
          </ul>
        </Show>

        <div
          ref={(el) => {
            nextButtonEl = el;
          }}
          role="alert"
          class="alert alert-soft gap-1"
        >
          <span>Press button {parsed().nextButton}</span>
          <span class="loading loading-dots loading-xs" />
        </div>

        <div class="card-actions">
          <button type="button" class="btn btn-outline" onClick={() => props.onCaptureDone()}>
            Finish recording
          </button>
        </div>
      </div>
    </section>
  );
}
