import type { ButtonWithoutBadge, Layout } from "./Config.ts";

/** Decode layout button presses from a HID input report. */
function highestBitIndex(mask: number, bit = 0): number {
  if (mask <= 1) return bit;
  return highestBitIndex(mask >>> 1, bit + 1);
}

export function getWithoutBadgeButtons(layout: Layout): ButtonWithoutBadge[] {
  return layout.buttons.kind === "withoutBadge"
    ? layout.buttons.buttons
    : layout.buttons.buttons.map(({ number, label, mask, defaultFunction }) => ({
        number,
        label,
        mask,
        defaultFunction,
      }));
}

function buttonFieldBase(layout: Layout, bufferIndex: number): number {
  const buttons = getWithoutBadgeButtons(layout);
  const pressHold = buttons.find((button) => button.defaultFunction === "pressHold");
  if (!pressHold || pressHold.mask === 0) return bufferIndex;
  return bufferIndex - Math.floor(highestBitIndex(pressHold.mask) / 8);
}

function buttonFieldByteCount(layout: Layout): number {
  let acc = 0;
  for (const button of getWithoutBadgeButtons(layout)) {
    if (button.mask === 0) continue;
    const bit = highestBitIndex(button.mask);
    if (bit > acc) acc = bit;
  }
  return Math.floor(acc / 8) + 1;
}

export function readButtonValue(
  data: DataView,
  layout: Layout,
  bufferIndex: number,
): number | undefined {
  const base = buttonFieldBase(layout, bufferIndex);
  const byteCount = buttonFieldByteCount(layout);
  if (base < 0 || base + byteCount > data.byteLength) return undefined;

  let acc = 0;
  for (let offset = 0; offset < byteCount; offset++) {
    const byte = data.getUint8(base + offset);
    acc |= byte << (offset * 8);
  }
  return acc;
}

export function pressedNumbers(layout: Layout, buttonValue: number): number[] {
  return getWithoutBadgeButtons(layout)
    .filter((button) => (buttonValue & button.mask) === button.mask)
    .map((button) => button.number);
}

export function isNumberPressed(pressed: number[], number: number): boolean {
  return pressed.some((n) => n === number);
}
