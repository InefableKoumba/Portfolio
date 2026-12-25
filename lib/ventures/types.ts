export type VentureStage = "idea" | "validation" | "building" | "live" | "paused";
export type Currency = "XAF" | "EUR" | "USD";
export type FinanceScenario = "conservative" | "base" | "optimistic";

export type OpNodeKind = "process" | "system" | "revenue" | "external" | "milestone";
export type OpNodeStatus = "planned" | "active" | "blocked";
export type OpEdgeKind = "work" | "money" | "depends";

export interface OpNode {
  id: string;
  title: string;
  kind: OpNodeKind;
  status: OpNodeStatus;
  x: number;
  y: number;
  monthlyCost: number;
  notes: string;
}

export interface OpEdge {
  id: string;
  from: string;
  to: string;
  kind: OpEdgeKind;
  label: string;
}

export type RequirementPriority = "must" | "should" | "later";
export type RequirementStatus = "todo" | "in_progress" | "done";
export type RequirementCategory = "product" | "ops" | "legal" | "growth" | "tech";

export interface Requirement {
  id: string;
  title: string;
  priority: RequirementPriority;
  status: RequirementStatus;
  category: RequirementCategory;
  nodeId?: string;
  notes: string;
}

export type MissingKeyCategory = "access" | "legal" | "capital" | "external" | "market" | "asset";
export type MissingKeySeverity = "launch" | "scale";
export type MissingKeyStatus = "missing" | "in_progress" | "secured";

export interface MissingKey {
  id: string;
  title: string;
  category: MissingKeyCategory;
  severity: MissingKeySeverity;
  status: MissingKeyStatus;
  resolution: string;
  nodeId?: string;
}

export type TaskStatus = "backlog" | "in_progress" | "done";
export type TaskPriority = "low" | "medium" | "high";

export interface VentureTask {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  nodeId?: string;
  requirementId?: string;
  notes: string;
}

export type ExpenseType = "capex" | "opex" | "cogs";

export interface ExpenseItem {
  id: string;
  title: string;
  type: ExpenseType;
  category: string;
  planned: number;
  actual: number;
  nodeId?: string;
  notes: string;
}

export interface RevenueStream {
  id: string;
  title: string;
  unitPrice: number;
  monthlyUnits: number;
  actualMonthly: number;
  nodeId?: string;
  notes: string;
}

export interface Venture {
  id: string;
  name: string;
  tagline: string;
  stage: VentureStage;
  currency: Currency;
  createdAt: string;
  updatedAt: string;
  nodes: OpNode[];
  edges: OpEdge[];
  requirements: Requirement[];
  missingKeys: MissingKey[];
  tasks: VentureTask[];
  expenses: ExpenseItem[];
  revenues: RevenueStream[];
}
