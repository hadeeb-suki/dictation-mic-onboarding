/** One HID input report — only raw capture data lives in state. */
export type LoggedEvent = {
  timeStamp: number;
  hex: string;
};

export function bufferToHex(data: Uint8Array): string {
  const bytes: string[] = [];
  for (let i = 0; i < data.length; i++) {
    bytes.push(data[i]!.toString(16).padStart(2, "0"));
  }
  return bytes.join(" ");
}

export function eventToHex(event: HIDInputReportEvent): string {
  return bufferToHex(new Uint8Array(event.data.buffer));
}

/**
 * UI-only: button number for each event, in log order.
 * Each button collects up to two distinct signals (press, then release). A new
 * distinct hex after that opens the next button. A shared release pattern still
 * stays on the open button while it has fewer than two distinct hexes.
 */
export function buttonNumberPerEvent(events: LoggedEvent[]): number[] {
  const numbers: number[] = [];

  events.forEach((event, index) => {
    const current = numbers.at(-1);
    let buttonNumber: number;

    if (current === undefined) {
      buttonNumber = 1;
    } else {
      const distinct = new Set<string>();
      numbers.forEach((bn, i) => {
        if (bn === current) {
          const prior = events[i];
          if (prior) distinct.add(prior.hex);
        }
      });

      if (distinct.has(event.hex) || distinct.size < 2) {
        buttonNumber = current;
      } else {
        let priorButton: number | undefined;
        for (let i = 0; i < index; i++) {
          const prior = events[i];
          const bn = numbers[i];
          if (prior && bn !== undefined && prior.hex === event.hex) {
            priorButton = bn;
            break;
          }
        }
        buttonNumber = priorButton ?? current + 1;
      }
    }

    numbers.push(buttonNumber);
  });

  return numbers;
}

/** Unique button numbers present in the log, in ascending order. UI only. */
export function buttonNumbersInLog(events: LoggedEvent[]): number[] {
  const seen = new Set<number>();
  const numbers: number[] = [];

  for (const bn of buttonNumberPerEvent(events)) {
    if (!seen.has(bn)) {
      seen.add(bn);
      numbers.push(bn);
    }
  }

  return numbers.toSorted((a, b) => a - b);
}

export function deviceIdHex(vendorId: number, productId: number): string {
  return vendorId.toString(16).padStart(4, "0") + ":" + productId.toString(16).padStart(4, "0");
}

function downloadText(filename: string, contents: string, mimeType: string) {
  const blob = new Blob([contents], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadJson(filename: string, data: unknown) {
  downloadText(filename, JSON.stringify(data, null, 2), "application/json");
}
