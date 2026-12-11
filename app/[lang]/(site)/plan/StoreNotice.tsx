export default function StoreNotice({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <p role="status" className="mx-auto mb-6 max-w-[1440px] px-5 md:px-10">
      <span className="block border border-thermal/50 px-4 py-3 text-[14px] text-thermal">
        Progress couldn&apos;t be loaded right now. The plan is shown without it.
      </span>
    </p>
  );
}
