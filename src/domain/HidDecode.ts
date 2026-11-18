import type { ButtonWithoutBadge, Layout } from "./Config.ts";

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

export function pressedNumbers(layout: Layout, buttonValue: number): number[] {
  return getWithoutBadgeButtons(layout)
    .filter((button) => (buttonValue & button.mask) === button.mask)
    .map((button) => button.number);
}

export function isNumberPressed(pressed: number[], number: number): boolean {
  return pressed.some((n) => n === number);
}
