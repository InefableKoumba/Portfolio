// Shared control styles. Plain strings so server and client components can both use them.

const base =
  "inline-flex items-center justify-center gap-2 rounded-control text-center font-bold whitespace-nowrap select-none " +
  "active:translate-x-px active:translate-y-px disabled:pointer-events-none disabled:opacity-50";

const regular = "min-h-12 px-5 text-[16px]";
const dense = "min-h-11 px-4 text-[14px] md:min-h-10";

const primary = "bg-carbon text-on-carbon hover:opacity-95";
const secondary = "border-[1.5px] border-ink text-ink hover:bg-copy/40";

/** One primary per view or per ticket. */
export const btnPrimary = `${base} ${regular} ${primary}`;
export const btnSecondary = `${base} ${regular} ${secondary}`;
export const btnPrimaryDense = `${base} ${dense} ${primary}`;
export const btnSecondaryDense = `${base} ${dense} ${secondary}`;
/** Only inside a confirmation dialog. */
export const btnDanger = `${base} ${dense} bg-red text-on-carbon hover:opacity-95`;
/** Square icon-only button. Always give it an aria-label. */
export const btnIcon =
  "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-edge bg-sheet text-ink hover:bg-copy/40";

export const input =
  "w-full min-h-11 rounded-control border-[1.5px] border-edge bg-sheet px-3 py-2 text-[16px] text-ink placeholder:text-subtle";

export const chip = "inline-flex items-center gap-1.5 rounded-chip px-2 py-0.5 t-label";

/** Page column shared by every public page. */
export const wrap = "mx-auto max-w-[1120px] px-4 md:px-6";
