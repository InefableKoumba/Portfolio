import type { Metadata } from "next";
import { loadPlan } from "@/lib/plan/load";
import { buildCalendar } from "@/lib/plan/calendar";
import Heatmap, { Legend } from "@/components/plan/Heatmap";
import PlanHeader from "../PlanHeader";
import StoreNotice from "../StoreNotice";
import { wrap } from "@/components/ui/styles";

export const metadata: Metadata = { title: "Calendar" };

export default async function CalendarPage() {
  const { owner, progress, today, sched, storeError } = await loadPlan();
  const model = buildCalendar(sched, progress, today);
  const logged = Object.keys(progress.dayLogs).length;

  return (
    <>
      <PlanHeader
        title="Every day"
        lead={`${model.cells.length} days, ${model.weeks} weeks. ${logged} logged so far. Bands mark each block; rest weeks are hatched.`}
      />
      <StoreNotice show={storeError} />
      <div className={wrap}>
        <div className="rounded-paper bg-sheet p-5 md:p-6">
          <div className="mb-6">
            <Legend />
          </div>
          <Heatmap model={model} owner={owner} />
        </div>
      </div>
    </>
  );
}
