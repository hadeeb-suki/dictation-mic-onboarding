import { createSignal, Show } from "solid-js";

type ConnectDeviceProps = {
  onConnect: (devices: HIDDevice[]) => void;
};

export function ConnectDevice(props: ConnectDeviceProps) {
  const [isConnecting, setIsConnecting] = createSignal(false);
  const [statusMessage, setStatusMessage] = createSignal<string>();

  const connectDevices = async () => {
    setIsConnecting(true);
    const picked = await navigator.hid.requestDevice({ filters: [] });

    if (picked.length === 0) {
      setStatusMessage("No device was selected. Click Connect device again whenever you're ready.");
      setIsConnecting(false);
    } else {
      setIsConnecting(false);
      props.onConnect(picked);
    }
  };

  return (
    <section class="card card-border bg-base-100 animate-step-in">
      <div class="card-body">
        <h2 class="card-title">Step 1 — Connect the device</h2>
        <p class="text-base leading-relaxed">
          Plug the dictation or microphone device into this computer, then click{" "}
          <strong>Connect device</strong>.
          <br />
          The browser will show a permission prompt — select the device from the list and click{" "}
          <strong>Connect</strong> to grant access.
        </p>
        <Show when={statusMessage()}>
          {(msg) => (
            <div role="alert" class="alert alert-info">
              <span>{msg()}</span>
            </div>
          )}
        </Show>
        <div class="card-actions">
          <button
            type="button"
            disabled={isConnecting()}
            onClick={() => void connectDevices()}
            class="btn btn-primary"
          >
            <Show when={isConnecting()} fallback="Connect device">
              <span class="loading loading-spinner loading-sm" />
              Connecting…
            </Show>
          </button>
        </div>
      </div>
    </section>
  );
}
