import olympusRecmicDr1200Artwork from "./images/olympus-recmic-dr-1200.png";
import omRecmicRm4010nArtwork from "./images/om-recmic-rm-4010n.png";
import philipsSpeechmikeArtwork from "./images/philips-speechmike.svg";
import philipsSpeechoneArtwork from "./images/philips-speechone.png";
import powermic3Artwork from "./images/powermic-3.png";
import powermic4Artwork from "./images/powermic-4.png";

type ButtonFunction = "none" | "pressHold" | "nextField" | "previousField";

type Badge = { x: number; y: number };

export type Button = {
  number: number;
  label: string;
  mask: number;
  defaultFunction: ButtonFunction;
  badge: Badge;
};

export type ButtonWithoutBadge = {
  number: number;
  label: string;
  mask: number;
  defaultFunction: ButtonFunction;
};

type ButtonList =
  | { kind: "withBadge"; buttons: Button[] }
  | { kind: "withoutBadge"; buttons: ButtonWithoutBadge[] };

type Artwork = {
  src: string;
  width: number;
  height: number;
  left: number;
  top: number;
};

export type Layout = {
  artwork: Artwork;
  buttons: ButtonList;
};

export type DeviceInfo = {
  deviceName: string;
  vendorId: number;
  productId: number;
  usagePage: number;
  /**
   * Decode pressed-button bits from a HID input report.
   * Return `null` to ignore the report (e.g. non-button SpeechMike commands).
   */
  getInputBitmask: (data: DataView) => number | null;
  layout: Layout;
};

/**
 * SpeechMike-family button bitmask (SpeechMike 3, PowerMic 4) from a HID input report.
 *
 * Only command byte `0x80` is a button event. Other commands (e.g. motion
 * `0x9e` when the device is lifted) must not be treated as button presses,
 * or they can look like Record and start dictation (DIGI-9716).
 */
function getSpeechMikeFamilyInputBitmask(data: DataView): number | null {
  const BUTTON_PRESS_EVENT_COMMAND = 0x80;
  const isButtonPressEvent = data.getUint8(0) === BUTTON_PRESS_EVENT_COMMAND;
  if (!isButtonPressEvent) {
    return null;
  }

  return data.getUint16(7, /* littleEndian= */ true);
}

export const panelWidth = 360;
export const panelHeight = 365;

const speechMike3Layout: Layout = {
  artwork: {
    src: philipsSpeechmikeArtwork,
    width: 339.125,
    height: 726.596,
    left: 88.87,
    top: -107.02,
  },
  buttons: {
    kind: "withBadge",
    buttons: [
      {
        number: 1,
        label: "EOL",
        mask: 1 << 13,
        defaultFunction: "none",
        badge: { x: 0.089, y: 0.279 },
      },
      {
        number: 2,
        label: "Instruction (-i-)",
        mask: 1 << 15,
        defaultFunction: "none",
        badge: { x: 0.262, y: 0.248 },
      },
      {
        number: 3,
        label: "Insert/Overwrite",
        mask: 1 << 14,
        defaultFunction: "none",
        badge: { x: 0.431, y: 0.279 },
      },
      {
        number: 4,
        label: "Rewind",
        mask: 1 << 12,
        defaultFunction: "previousField",
        badge: { x: 0.098, y: 0.392 },
      },
      {
        number: 5,
        label: "Record",
        mask: 1 << 8,
        defaultFunction: "pressHold",
        badge: { x: 0.262, y: 0.31 },
      },
      {
        number: 6,
        label: "Forward",
        mask: 1 << 11,
        defaultFunction: "nextField",
        badge: { x: 0.431, y: 0.392 },
      },
      {
        number: 7,
        label: "Play/Pause",
        mask: 1 << 10,
        defaultFunction: "none",
        badge: { x: 0.262, y: 0.417 },
      },
      {
        number: 8,
        label: "F1",
        mask: 1 << 1,
        defaultFunction: "none",
        badge: { x: 0.098, y: 0.535 },
      },
      {
        number: 9,
        label: "F2",
        mask: 1 << 2,
        defaultFunction: "none",
        badge: { x: 0.098, y: 0.57 },
      },
      {
        number: 10,
        label: "F3",
        mask: 1 << 3,
        defaultFunction: "none",
        badge: { x: 0.431, y: 0.535 },
      },
      {
        number: 11,
        label: "F4",
        mask: 1 << 4,
        defaultFunction: "none",
        badge: { x: 0.431, y: 0.57 },
      },
    ],
  },
};

const speechOneLayout: Layout = {
  artwork: {
    src: philipsSpeechoneArtwork,
    width: 220,
    height: 430.5,
    left: 70,
    top: -40,
  },
  buttons: {
    kind: "withBadge",
    buttons: [
      {
        number: 1,
        label: "EOL / Priority",
        mask: 1 << 13,
        defaultFunction: "none",
        badge: { x: 0.32, y: 0.18 },
      },
      {
        number: 2,
        label: "Instruction (-i-)",
        mask: 1 << 15,
        defaultFunction: "none",
        badge: { x: 0.5, y: 0.155 },
      },
      {
        number: 3,
        label: "Insert/Overwrite",
        mask: 1 << 14,
        defaultFunction: "none",
        badge: { x: 0.68, y: 0.18 },
      },
      {
        number: 4,
        label: "Rewind",
        mask: 1 << 12,
        defaultFunction: "previousField",
        badge: { x: 0.3, y: 0.26 },
      },
      {
        number: 5,
        label: "Record",
        mask: 1 << 8,
        defaultFunction: "pressHold",
        badge: { x: 0.5, y: 0.24 },
      },
      {
        number: 6,
        label: "Forward",
        mask: 1 << 11,
        defaultFunction: "nextField",
        badge: { x: 0.7, y: 0.26 },
      },
      {
        number: 7,
        label: "Play/Pause",
        mask: 1 << 10,
        defaultFunction: "none",
        badge: { x: 0.5, y: 0.32 },
      },
      {
        number: 8,
        label: "F1",
        mask: 1 << 1,
        defaultFunction: "none",
        badge: { x: 0.34, y: 0.48 },
      },
      {
        number: 9,
        label: "F2",
        mask: 1 << 2,
        defaultFunction: "none",
        badge: { x: 0.34, y: 0.525 },
      },
      {
        number: 10,
        label: "F3",
        mask: 1 << 3,
        defaultFunction: "none",
        badge: { x: 0.66, y: 0.48 },
      },
      {
        number: 11,
        label: "F4",
        mask: 1 << 4,
        defaultFunction: "none",
        badge: { x: 0.66, y: 0.525 },
      },
    ],
  },
};

const speechMikeIiProPlusLayout: Layout = {
  artwork: {
    src: "",
    width: 340,
    height: 283,
    left: 10,
    top: 40,
  },
  buttons: {
    kind: "withoutBadge",
    buttons: [
      {
        number: 1,
        label: "EOL / Priority",
        mask: 1 << 13,
        defaultFunction: "none",
      },
      {
        number: 2,
        label: "Insert/Overwrite",
        mask: 1 << 14,
        defaultFunction: "none",
      },
      {
        number: 3,
        label: "Record",
        mask: 1 << 8,
        defaultFunction: "pressHold",
      },
      {
        number: 4,
        label: "Rewind",
        mask: 1 << 12,
        defaultFunction: "previousField",
      },
      {
        number: 5,
        label: "Play/Stop",
        mask: 1 << 10,
        defaultFunction: "none",
      },
      {
        number: 6,
        label: "Forward",
        mask: 1 << 11,
        defaultFunction: "nextField",
      },
      {
        number: 7,
        label: "F1",
        mask: 1 << 1,
        defaultFunction: "none",
      },
      {
        number: 8,
        label: "F2",
        mask: 1 << 2,
        defaultFunction: "none",
      },
      {
        number: 9,
        label: "F3",
        mask: 1 << 3,
        defaultFunction: "none",
      },
      {
        number: 10,
        label: "F4",
        mask: 1 << 4,
        defaultFunction: "none",
      },
    ],
  },
};

const speechMikeProLayout: Layout = {
  artwork: {
    src: "",
    width: 300,
    height: 300,
    left: 30,
    top: 20,
  },
  buttons: {
    kind: "withoutBadge",
    buttons: [
      {
        number: 1,
        label: "EOL / Priority",
        mask: 1 << 13,
        defaultFunction: "none",
      },
      {
        number: 2,
        label: "Record",
        mask: 1 << 8,
        defaultFunction: "pressHold",
      },
      {
        number: 3,
        label: "Insert/Overwrite",
        mask: 1 << 14,
        defaultFunction: "none",
      },
      {
        number: 4,
        label: "Rewind",
        mask: 1 << 12,
        defaultFunction: "previousField",
      },
      {
        number: 5,
        label: "Play/Stop",
        mask: 1 << 10,
        defaultFunction: "none",
      },
      {
        number: 6,
        label: "Forward",
        mask: 1 << 11,
        defaultFunction: "nextField",
      },
    ],
  },
};

const powerMic3Layout: Layout = {
  artwork: {
    src: powermic3Artwork,
    width: 228,
    height: 730,
    left: 66,
    top: -150,
  },
  buttons: {
    kind: "withBadge",
    buttons: [
      {
        number: 1,
        label: "Transcribe",
        mask: 1 << 0,
        defaultFunction: "none",
        badge: { x: 0.5, y: 0.281 },
      },
      {
        number: 2,
        label: "Tab Backward",
        mask: 1 << 1,
        defaultFunction: "previousField",
        badge: { x: 0.197, y: 0.345 },
      },
      {
        number: 3,
        label: "Record",
        mask: 1 << 2,
        defaultFunction: "pressHold",
        badge: { x: 0.5, y: 0.333 },
      },
      {
        number: 4,
        label: "Tab Forward",
        mask: 1 << 3,
        defaultFunction: "nextField",
        badge: { x: 0.798, y: 0.345 },
      },
      {
        number: 5,
        label: "Rewind",
        mask: 1 << 4,
        defaultFunction: "none",
        badge: { x: 0.219, y: 0.415 },
      },
      {
        number: 6,
        label: "Forward",
        mask: 1 << 5,
        defaultFunction: "none",
        badge: { x: 0.781, y: 0.415 },
      },
      {
        number: 7,
        label: "Stop/Play",
        mask: 1 << 6,
        defaultFunction: "none",
        badge: { x: 0.5, y: 0.452 },
      },
      {
        number: 8,
        label: "Custom Left",
        mask: 1 << 7,
        defaultFunction: "none",
        badge: { x: 0.184, y: 0.514 },
      },
      {
        number: 9,
        label: "Enter/Select",
        mask: 1 << 8,
        defaultFunction: "none",
        badge: { x: 0.5, y: 0.516 },
      },
      {
        number: 10,
        label: "Custom Right",
        mask: 1 << 9,
        defaultFunction: "none",
        badge: { x: 0.816, y: 0.514 },
      },
    ],
  },
};

const powerMic4Layout: Layout = {
  artwork: {
    src: powermic4Artwork,
    width: 210.5,
    height: 730,
    left: 74.75,
    top: -170,
  },
  buttons: {
    kind: "withBadge",
    buttons: [
      {
        number: 1,
        label: "Rewind",
        mask: 1 << 13,
        defaultFunction: "none",
        badge: { x: 0.154, y: 0.315 },
      },
      {
        number: 2,
        label: "Enter/Select",
        mask: 1 << 15,
        defaultFunction: "none",
        badge: { x: 0.5, y: 0.285 },
      },
      {
        number: 3,
        label: "Forward",
        mask: 1 << 14,
        defaultFunction: "none",
        badge: { x: 0.856, y: 0.315 },
      },
      {
        number: 4,
        label: "Record",
        mask: 1 << 8,
        defaultFunction: "pressHold",
        badge: { x: 0.5, y: 0.343 },
      },
      {
        number: 5,
        label: "Tab Backward",
        mask: 1 << 12,
        defaultFunction: "previousField",
        badge: { x: 0.224, y: 0.386 },
      },
      {
        number: 6,
        label: "Play/Pause",
        mask: 1 << 10,
        defaultFunction: "none",
        badge: { x: 0.5, y: 0.436 },
      },
      {
        number: 7,
        label: "Tab Forward",
        mask: 1 << 11,
        defaultFunction: "nextField",
        badge: { x: 0.776, y: 0.386 },
      },
      {
        number: 8,
        label: "Function A",
        mask: 1 << 1,
        defaultFunction: "none",
        badge: { x: 0.171, y: 0.655 },
      },
      {
        number: 9,
        label: "Function B",
        mask: 1 << 2,
        defaultFunction: "none",
        badge: { x: 0.171, y: 0.693 },
      },
      {
        number: 10,
        label: "Function C",
        mask: 1 << 3,
        defaultFunction: "none",
        badge: { x: 0.838, y: 0.655 },
      },
      {
        number: 11,
        label: "Function D",
        mask: 1 << 4,
        defaultFunction: "none",
        badge: { x: 0.838, y: 0.693 },
      },
    ],
  },
};

/**
 * Olympus / OM RecMic family button bits (uint32 LE @ byte 0).
 * Shared by DR-1200, RM-4010P, and RM-4010N — same report encoding for the
 * common buttons (NEW, INSTR, INSERT, Record, Play, REW, FF, F1–F4).
 * Motion reports (4010N stand pickup) share a signature at byte offset 4 and
 * must not be treated as button presses.
 */
function getOlympusRecmicInputBitmask(data: DataView): number | null {
  if (data.byteLength < 4) return null;

  const motionSignature = [0x03, 0x00, 0x00, 0x06, 0xd0, 0x19] as const;
  const motionOffset = 4;
  if (data.byteLength >= motionOffset + motionSignature.length + 1) {
    let isMotion = true;
    for (let i = 0; i < motionSignature.length; i++) {
      if (data.getUint8(motionOffset + i) !== motionSignature[i]) {
        isMotion = false;
        break;
      }
    }
    if (isMotion) return null;
  }

  return data.getUint32(0, /* littleEndian= */ true);
}

/** Shared RecMic II RM-4010N / RM-4010P faceplate artwork. */
const omRecmicRm4010Artwork: Artwork = {
  src: omRecmicRm4010nArtwork,
  width: 190,
  height: 853.3,
  left: 85,
  top: -110,
};

/**
 * Shared RM-4010N / RM-4010P buttons (4010N SDK masks).
 * Volume −/+, Left/Right/Center omitted.
 */
const omRecmicRm4010Buttons: Button[] = [
  {
    number: 1,
    label: "NEW",
    mask: 1 << 10,
    defaultFunction: "none",
    badge: { x: 0.28, y: 0.185 },
  },
  {
    number: 2,
    label: "INSTR",
    mask: 1 << 6,
    defaultFunction: "none",
    badge: { x: 0.5, y: 0.175 },
  },
  {
    number: 3,
    label: "INSERT/OVER",
    mask: 1 << 24,
    defaultFunction: "none",
    badge: { x: 0.72, y: 0.185 },
  },
  {
    number: 4,
    label: "Record",
    mask: 1 << 4,
    defaultFunction: "pressHold",
    badge: { x: 0.5, y: 0.235 },
  },
  {
    number: 5,
    label: "Play",
    mask: 1 << 1,
    defaultFunction: "none",
    badge: { x: 0.5, y: 0.285 },
  },
  {
    number: 6,
    label: "REW",
    mask: 1 << 2,
    defaultFunction: "previousField",
    badge: { x: 0.28, y: 0.29 },
  },
  {
    number: 7,
    label: "FF",
    mask: 1 << 3,
    defaultFunction: "nextField",
    badge: { x: 0.72, y: 0.29 },
  },
  {
    number: 8,
    label: "F1",
    mask: 1 << 14,
    defaultFunction: "none",
    badge: { x: 0.28, y: 0.393 },
  },
  {
    number: 9,
    label: "F2",
    mask: 1 << 15,
    defaultFunction: "none",
    badge: { x: 0.28, y: 0.46 },
  },
  {
    number: 10,
    label: "F3",
    mask: 1 << 19,
    defaultFunction: "none",
    badge: { x: 0.72, y: 0.393 },
  },
  {
    number: 11,
    label: "F4",
    mask: 1 << 22,
    defaultFunction: "none",
    badge: { x: 0.72, y: 0.46 },
  },
];

const omRecmicRm4010nLayout: Layout = {
  artwork: omRecmicRm4010Artwork,
  buttons: { kind: "withBadge", buttons: omRecmicRm4010Buttons },
};

const olympusRecmicRm4010pLayout: Layout = {
  artwork: omRecmicRm4010Artwork,
  buttons: { kind: "withBadge", buttons: omRecmicRm4010Buttons },
};

/** Olympus RecMic DR-1200 — same uint32 LE masks as 4010N; no INSTR / volume. */
const olympusRecmicDr1200Layout: Layout = {
  artwork: {
    src: olympusRecmicDr1200Artwork,
    // Image is 362×689 with the mic in a narrow center column (~0.32–0.68).
    width: 300,
    height: 571,
    left: 30,
    top: -80,
  },
  buttons: {
    kind: "withBadge",
    buttons: [
      {
        number: 1,
        label: "NEW",
        mask: 1 << 10,
        defaultFunction: "none",
        badge: { x: 0.4, y: 0.22 },
      },
      {
        number: 2,
        label: "Record",
        mask: 1 << 4,
        defaultFunction: "pressHold",
        badge: { x: 0.5, y: 0.22 },
      },
      {
        number: 3,
        label: "INSERT/OVER",
        mask: 1 << 24,
        defaultFunction: "none",
        badge: { x: 0.6, y: 0.22 },
      },
      {
        number: 4,
        label: "REW",
        mask: 1 << 2,
        defaultFunction: "previousField",
        badge: { x: 0.4, y: 0.32 },
      },
      {
        number: 5,
        label: "Play",
        mask: 1 << 1,
        defaultFunction: "none",
        badge: { x: 0.5, y: 0.32 },
      },
      {
        number: 6,
        label: "FF",
        mask: 1 << 3,
        defaultFunction: "nextField",
        badge: { x: 0.6, y: 0.32 },
      },
      {
        number: 7,
        label: "F1",
        mask: 1 << 14,
        defaultFunction: "none",
        badge: { x: 0.35, y: 0.5 },
      },
      {
        number: 8,
        label: "F2",
        mask: 1 << 15,
        defaultFunction: "none",
        badge: { x: 0.45, y: 0.5 },
      },
      {
        number: 9,
        label: "F3",
        mask: 1 << 19,
        defaultFunction: "none",
        badge: { x: 0.55, y: 0.5 },
      },
      {
        number: 10,
        label: "F4",
        mask: 1 << 22,
        defaultFunction: "none",
        badge: { x: 0.65, y: 0.5 },
      },
    ],
  },
};

function philipsDevice(args: {
  deviceName: string;
  productId: number;
  layout: Layout;
}): DeviceInfo {
  return {
    deviceName: args.deviceName,
    vendorId: 0x0911,
    productId: args.productId,
    usagePage: 0xffa0,
    getInputBitmask: getSpeechMikeFamilyInputBitmask,
    layout: args.layout,
  };
}

export const supportedHidDevices: DeviceInfo[] = [
  philipsDevice({
    deviceName: "Philips SpeechMike 3",
    productId: 0x0c1c,
    layout: speechMike3Layout,
  }),
  // Premium Air shares the SpeechMike 3 form factor and button map.
  philipsDevice({
    deviceName: "Philips SpeechMike Premium Air",
    productId: 0x0c1d,
    layout: speechMike3Layout,
  }),
  philipsDevice({
    deviceName: "Philips SpeechOne / SpeechMike Ambient",
    productId: 0x0c1e,
    layout: speechOneLayout,
  }),
  philipsDevice({
    deviceName: "Philips SpeechMike II Pro Plus",
    productId: 0x149a,
    layout: speechMikeIiProPlusLayout,
  }),
  philipsDevice({
    deviceName: "Philips SpeechMike Pro",
    productId: 0x2512,
    layout: speechMikeProLayout,
  }),
  {
    deviceName: "Nuance PowerMic 3",
    vendorId: 0x0554,
    productId: 0x1001,
    usagePage: 0x0001,
    getInputBitmask: (data) => data.getUint16(1, /* littleEndian= */ true),
    layout: powerMic3Layout,
  },
  {
    deviceName: "Nuance PowerMic 4",
    vendorId: 0x0554,
    productId: 0x0064,
    // PowerMic 4 uses the same input bitmasks & usage page as SpeechMike 3
    usagePage: 0xffa0,
    getInputBitmask: getSpeechMikeFamilyInputBitmask,
    layout: powerMic4Layout,
  },
  {
    deviceName: "Olympus RecMic DR-1200",
    vendorId: 0x07b4,
    productId: 0x0255,
    usagePage: 0x000c,
    getInputBitmask: getOlympusRecmicInputBitmask,
    layout: olympusRecmicDr1200Layout,
  },
  {
    deviceName: "Olympus RecMic II RM-4010P",
    vendorId: 0x07b4,
    productId: 0x0297,
    usagePage: 0x000c,
    getInputBitmask: getOlympusRecmicInputBitmask,
    layout: olympusRecmicRm4010pLayout,
  },
  {
    deviceName: "OM RecMic II RM-4010N",
    vendorId: 0x33a2,
    productId: 0x0297,
    usagePage: 0x000c,
    getInputBitmask: getOlympusRecmicInputBitmask,
    layout: omRecmicRm4010nLayout,
  },
];
