import type { JSX } from "@solidjs/web";
import { CheckIcon } from "./Icons.tsx";

type CompletedStepProps = {
  title: string;
  summary: JSX.Element;
};

export function CompletedStep(props: CompletedStepProps) {
  return (
    <section class="card card-border animate-step-in border-success/40 bg-success/10">
      <div class="card-body flex-row items-center gap-3 py-4">
        <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-success text-success-content">
          <CheckIcon />
        </span>
        <div class="flex flex-col gap-0.5">
          <h2 class="font-semibold">{props.title}</h2>
          <p class="text-base-content/70 text-sm leading-relaxed">{props.summary}</p>
        </div>
      </div>
    </section>
  );
}
