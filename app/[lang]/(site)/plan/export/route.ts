import { isOwner } from "@/lib/plan/auth";
import { store } from "@/lib/plan/store";
import { todayStr } from "@/lib/plan/dates";

/** Owner-only download of all progress as JSON, for backup and re-import. */
export async function GET() {
  if (!(await isOwner())) return new Response("Unauthorized", { status: 401 });
  const progress = await store.get();
  return new Response(JSON.stringify(progress, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="plan-progress-${todayStr()}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
