import { For, Show } from "solid-js";
import { panelHeight, panelWidth, type Button, type Layout } from "../domain/Config.ts";
import { isNumberPressed } from "../domain/HidDecode.ts";

type ArtworkProps = {
  layout: Layout;
  buttons: Button[];
  pressedNumbers: number[];
};

function Artwork(props: ArtworkProps) {
  const artwork = () => props.layout.artwork;

  return (
    <div
      class="bg-base-200 relative mx-auto overflow-hidden rounded-box"
      style={{
        width: `${panelWidth}px`,
        height: `${panelHeight}px`,
      }}
    >
      <div
        class="absolute"
        style={{
          width: `${artwork().width}px`,
          height: `${artwork().height}px`,
          left: `${artwork().left}px`,
          top: `${artwork().top}px`,
        }}
      >
        <img
          src={artwork().src}
          alt=""
          class="pointer-events-none h-full w-full max-w-none select-none"
          draggable="false"
        />

        <For each={props.buttons}>
          {(button) => {
            const pressed = () => isNumberPressed(props.pressedNumbers, button.number);
            return (
              <span
                title={button.label}
                aria-label={button.label}
                class={[
                  "badge badge-sm absolute -translate-x-1/2 -translate-y-1/2 font-semibold transition-all",
                  {
                    "badge-primary scale-110 shadow-md": pressed(),
                    "badge-neutral badge-soft": !pressed(),
                  },
                ]}
                style={{
                  left: `${button.badge.x * 100}%`,
                  top: `${button.badge.y * 100}%`,
                }}
              >
                {button.number}
              </span>
            );
          }}
        </For>
      </div>
    </div>
  );
}

type MicLayoutPreviewProps = {
  layout: Layout;
  pressedNumbers: number[];
};

export function MicLayoutPreview(props: MicLayoutPreviewProps) {
  return (
    <Show
      when={props.layout.buttons.kind === "withBadge" ? props.layout.buttons.buttons : undefined}
      fallback={<div>ArtWork Not available</div>}
    >
      {(buttons) => (
        <Artwork layout={props.layout} buttons={buttons()} pressedNumbers={props.pressedNumbers} />
      )}
    </Show>
  );
}
