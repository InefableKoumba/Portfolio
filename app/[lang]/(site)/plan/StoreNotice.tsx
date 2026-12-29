import { wrap } from "@/components/ui/styles";

export default function StoreNotice({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <div className={`${wrap} mb-6`}>
      <p role="status" className="rounded-paper bg-canary px-4 py-3 text-[15px]">
        Progress couldn&apos;t be loaded right now. The plan is shown without it.
      </p>
    </div>
  );
}
