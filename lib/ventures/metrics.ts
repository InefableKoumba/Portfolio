import type { Currency, FinanceScenario, Venture } from "./types";

export const SCENARIO_MULTIPLIER: Record<FinanceScenario, number> = {
  conservative: 0.6,
  base: 1.0,
  optimistic: 1.5,
};

export interface ReadinessSummary {
  score: number; // 0..1
  mustTotal: number;
  mustDone: number;
  blockersTotal: number;
  blockersSecured: number;
  tasksTotal: number;
  tasksDone: number;
  openBlockers: number;
}

export function computeReadiness(v: Venture): ReadinessSummary {
  const mustReqs = v.requirements.filter((r) => r.priority === "must");
  const mustDone = mustReqs.filter((r) => r.status === "done").length;

  const launchKeys = v.missingKeys.filter((k) => k.severity === "launch");
  const blockersSecured = launchKeys.filter((k) => k.status === "secured").length;

  const tasksTotal = v.tasks.length;
  const tasksDone = v.tasks.filter((t) => t.status === "done").length;

  const totalUnits = mustReqs.length + launchKeys.length;
  const doneUnits = mustDone + blockersSecured;
  const score = totalUnits === 0 ? (tasksTotal > 0 ? tasksDone / tasksTotal : 0) : doneUnits / totalUnits;

  return {
    score,
    mustTotal: mustReqs.length,
    mustDone,
    blockersTotal: launchKeys.length,
    blockersSecured,
    tasksTotal,
    tasksDone,
    openBlockers: launchKeys.length - blockersSecured,
  };
}

export interface MonthProjection {
  month: number;
  revenue: number;
  cost: number;
  net: number;
  cumulative: number;
}

export interface FinanceSummary {
  capexPlanned: number;
  capexActual: number;
  opexLedgerPlanned: number;
  opexLedgerActual: number;
  nodeMonthlyCosts: number;
  cogsMonthly: number;
  monthlyBurn: number;
  projectedMonthlyRevenue: number;
  actualMonthlyRevenue: number;
  monthlyNet: number;
  capitalNeeded: number;
  breakEvenMonth: number | null;
  projection12m: MonthProjection[];
}

export function computeFinances(v: Venture, scenario: FinanceScenario = "base"): FinanceSummary {
  const mult = SCENARIO_MULTIPLIER[scenario];

  let capexPlanned = 0;
  let capexActual = 0;
  let opexLedgerPlanned = 0;
  let opexLedgerActual = 0;
  let cogsMonthly = 0;

  for (const e of v.expenses) {
    if (e.type === "capex") {
      capexPlanned += e.planned;
      capexActual += e.actual;
    } else if (e.type === "opex") {
      opexLedgerPlanned += e.planned;
      opexLedgerActual += e.actual;
    } else {
      cogsMonthly += e.planned;
    }
  }

  const nodeMonthlyCosts = v.nodes.reduce((sum, n) => sum + (Number.isFinite(n.monthlyCost) ? n.monthlyCost : 0), 0);
  const monthlyBurn = opexLedgerPlanned + nodeMonthlyCosts + cogsMonthly;

  let projectedMonthlyRevenue = 0;
  let actualMonthlyRevenue = 0;
  for (const r of v.revenues) {
    projectedMonthlyRevenue += r.unitPrice * r.monthlyUnits * mult;
    actualMonthlyRevenue += r.actualMonthly;
  }

  const monthlyNet = projectedMonthlyRevenue - monthlyBurn;
  const capitalNeeded = capexPlanned + monthlyBurn * 3;

  const projection12m: MonthProjection[] = [];
  let cumulative = -capexPlanned;
  let breakEvenMonth: number | null = capexPlanned === 0 && monthlyNet >= 0 && projectedMonthlyRevenue > 0 ? 1 : null;

  for (let m = 1; m <= 12; m++) {
    cumulative += monthlyNet;
    if (breakEvenMonth === null && cumulative >= 0 && projectedMonthlyRevenue > 0) {
      breakEvenMonth = m;
    }
    projection12m.push({
      month: m,
      revenue: projectedMonthlyRevenue,
      cost: monthlyBurn,
      net: monthlyNet,
      cumulative,
    });
  }

  return {
    capexPlanned,
    capexActual,
    opexLedgerPlanned,
    opexLedgerActual,
    nodeMonthlyCosts,
    cogsMonthly,
    monthlyBurn,
    projectedMonthlyRevenue,
    actualMonthlyRevenue,
    monthlyNet,
    capitalNeeded,
    breakEvenMonth,
    projection12m,
  };
}

export function formatMoney(amount: number, currency: Currency): string {
  const rounded = Math.round(amount);
  const formatted = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.abs(rounded));
  const sign = rounded < 0 ? "-" : "";
  if (currency === "XAF") return `${sign}${formatted} FCFA`;
  if (currency === "EUR") return `${sign}${formatted} €`;
  return `${sign}$${formatted}`;
}

export function makeId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
}

export function createStarterVenture(name: string, tagline: string, currency: Currency): Venture {
  const now = new Date().toISOString();
  const nAcq = "node_acq";
  const nCore = "node_core";
  const nPay = "node_pay";
  const nInfra = "node_infra";

  return {
    id: makeId("v"),
    name: name.trim(),
    tagline: tagline.trim(),
    stage: "idea",
    currency,
    createdAt: now,
    updatedAt: now,
    nodes: [
      {
        id: nAcq,
        title: "Acquisition Channel",
        kind: "process",
        status: "planned",
        x: 60,
        y: 120,
        monthlyCost: 0,
        notes: "How customers discover and enter the funnel.",
      },
      {
        id: nCore,
        title: "Core Delivery Engine",
        kind: "process",
        status: "planned",
        x: 380,
        y: 120,
        monthlyCost: 0,
        notes: "Main product or service fulfillment workflow.",
      },
      {
        id: nPay,
        title: "Billing & Revenue",
        kind: "revenue",
        status: "planned",
        x: 700,
        y: 120,
        monthlyCost: 0,
        notes: "Checkout, invoicing, or Mobile Money / card collection.",
      },
      {
        id: nInfra,
        title: "Hosting & Tools",
        kind: "system",
        status: "planned",
        x: 380,
        y: 340,
        monthlyCost: 0,
        notes: "Domain, servers, database, and recurring SaaS.",
      },
    ],
    edges: [
      { id: "edge_1", from: nAcq, to: nCore, kind: "work", label: "Leads" },
      { id: "edge_2", from: nCore, to: nPay, kind: "money", label: "Checkout" },
      { id: "edge_3", from: nInfra, to: nCore, kind: "depends", label: "Powers" },
    ],
    requirements: [
      {
        id: makeId("req"),
        title: "Define MVP scope and core offer",
        priority: "must",
        status: "todo",
        category: "product",
        nodeId: nCore,
        notes: "",
      },
    ],
    missingKeys: [
      {
        id: makeId("key"),
        title: "Payment provider / collection account",
        category: "access",
        severity: "launch",
        status: "missing",
        resolution: "Verify merchant account and test payout flow.",
        nodeId: nPay,
      },
    ],
    tasks: [
      {
        id: makeId("tsk"),
        title: "Map complete operating workflow on canvas",
        status: "in_progress",
        priority: "high",
        nodeId: nCore,
        notes: "",
      },
    ],
    expenses: [],
    revenues: [],
  };
}
