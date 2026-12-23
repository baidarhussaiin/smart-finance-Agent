export type ToolId =
  | 'tavily_search'
  | 'wikipedia_search'
  | 'safe_calculator'
  | 'get_current_datetime'
  | 'manage_notes'
  | 'compound_interest';

export type AppView = 'dashboard' | 'overview';

export interface ToolDefinition {
  id: ToolId;
  name: string;
  shortLabel: string;
  description: string;
  tooltip: string;
  category: 'Search' | 'Compute' | 'Utility' | 'Memory' | 'Finance';
  engine: string;
  avgLatencyMs: number;
  samplePrompt: string;
  signature: string;
}

export interface NoteItem {
  id: string;
  title: string;
  date: string;
  timestamp: number;
  tags: string[];
  snippet: string;
  content: string;
  source?: string;
}

export type TraceStepStatus = 'pending' | 'running' | 'completed';

export interface TraceStep {
  id: string;
  toolId: ToolId;
  toolName: string;
  label: string;
  status: TraceStepStatus;
  latencyMs: number;
  provider: string;
  input: Record<string, unknown>;
  outputSummary: string;
  outputData: Record<string, unknown>;
}

export interface ResponseMetric {
  label: string;
  value: string;
  delta?: string;
  tone?: 'emerald' | 'indigo' | 'neutral';
}

export interface ResponseTable {
  title?: string;
  columns: string[];
  rows: string[][];
  numericColumns?: number[];
}

export interface ResponseSource {
  title: string;
  domain: string;
  date: string;
  summary: string;
  url: string;
}

export interface StructuredResponse {
  headline: string;
  lead: string;
  metrics?: ResponseMetric[];
  sections: Array<{
    heading: string;
    body?: string;
    bullets?: string[];
  }>;
  table?: ResponseTable;
  takeaways?: string[];
  sources?: ResponseSource[];
  savedNoteId?: string;
  calculatorSync?: CompoundInterestParams;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isChallenge?: boolean;
  routerDecision?: string;
  totalLatencyMs?: number;
  traceSteps?: TraceStep[];
  response?: StructuredResponse;
  isStreaming?: boolean;
  modelLabel?: string;
}

export interface CompoundInterestParams {
  principal: number;
  annualRate: number;
  years: number;
  monthlyContribution: number;
  compoundsPerYear: 1 | 4 | 12;
}

export interface CompoundYearPoint {
  year: number;
  balance: number;
  principalTotal: number;
  interestTotal: number;
  yearlyInterest: number;
}

export interface CompoundInterestResult {
  finalBalance: number;
  totalPrincipal: number;
  totalInterest: number;
  effectiveYieldPct: number;
  roiPct: number;
  schedule: CompoundYearPoint[];
}

export interface PromptPreset {
  id: string;
  title: string;
  prompt: string;
  tag: string;
  featured?: boolean;
  tools: ToolId[];
  isChallenge?: boolean;
}
