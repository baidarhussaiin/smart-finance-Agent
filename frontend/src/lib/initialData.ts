import type { NoteItem, PromptPreset, ToolDefinition, ToolId } from '../types/finagent';

export const TOOLS_CATALOG: ToolDefinition[] = [
  {
    id: 'tavily_search',
    name: 'Tavily Search',
    shortLabel: 'Web News',
    description: 'Real-time financial news and macro market retrieval with structured source citations.',
    tooltip: 'Real-time web news & macro market search via Tavily Search API',
    category: 'Search',
    engine: 'Tavily Web Index',
    avgLatencyMs: 310,
    samplePrompt: 'Search latest global finance and inflation news for Dec 2026',
    signature: 'tavily_search(query: str, topic="finance", max_results=5)',
  },
  {
    id: 'wikipedia_search',
    name: 'Wikipedia',
    shortLabel: 'Encyclopedia',
    description: 'Authoritative economic theory, monetary policy concepts, and historical background.',
    tooltip: 'Background economic knowledge & definitions via Wikipedia REST API',
    category: 'Search',
    engine: 'Wikipedia REST',
    avgLatencyMs: 185,
    samplePrompt: 'Explain inflation and how central banks control CPI via Wikipedia',
    signature: 'wikipedia_search(topic: str, sentences=5)',
  },
  {
    id: 'safe_calculator',
    name: 'Safe Calculator',
    shortLabel: 'AST Math',
    description: 'Deterministic recursive-descent AST expression evaluator with zero eval() exposure.',
    tooltip: 'AST math parser (no eval) for exact arithmetic & yield ratios',
    category: 'Compute',
    engine: 'Python/TS AST Parser',
    avgLatencyMs: 18,
    samplePrompt: 'Calculate (14693.28 - 10000) / 10000 * 100',
    signature: 'safe_calculator(expression: str) -> { value, ast }',
  },
  {
    id: 'get_current_datetime',
    name: 'Date & Time',
    shortLabel: 'UTC / PKT',
    description: 'Timezone-aware clock synchronizing UTC, Asia/Karachi (PKT), and fiscal countdowns.',
    tooltip: 'UTC & Asia/Karachi (PKT) timezone-aware market clock',
    category: 'Utility',
    engine: 'IANA ZoneInfo',
    avgLatencyMs: 14,
    samplePrompt: 'Check current Date & Time in UTC and Asia/Karachi (PKT).',
    signature: 'get_current_datetime(timezones=["UTC", "Asia/Karachi"])',
  },
  {
    id: 'manage_notes',
    name: 'Notes Manager',
    shortLabel: 'Knowledge Vault',
    description: 'Persistent workspace vault supporting save, list, keyword search, and delete actions.',
    tooltip: 'Save, list, search, and delete research notes in the Vault',
    category: 'Memory',
    engine: 'Vault Store',
    avgLatencyMs: 26,
    samplePrompt: 'Search my saved notes for Dec 2026 inflation summary.',
    signature: 'manage_notes(action: "save"|"list"|"search"|"delete", ...)',
  },
  {
    id: 'compound_interest',
    name: 'Compound Interest',
    shortLabel: 'Finance Engine',
    description: 'Multi-period compounding engine supporting annual, quarterly, and monthly schedules.',
    tooltip: 'Custom Finance Engine for compound growth projections',
    category: 'Finance',
    engine: 'Quant Growth Core',
    avgLatencyMs: 22,
    samplePrompt: 'Calculate $10,000 invested at 8% annual return for 5 years.',
    signature: 'compound_interest(principal, rate_pct, years, frequency)',
  },
];

export const INITIAL_NOTES: NoteItem[] = [
  {
    id: 'note-inflation-dec-2026',
    title: 'Personal Finance & Inflation Summary - Dec 2026',
    date: 'Dec 21, 2026',
    timestamp: new Date('2026-12-21T10:30:00Z').getTime(),
    tags: ['Inflation', 'Macro', 'Q4 2026'],
    snippet:
      'Core inflation stabilized near 2.4%–2.7% across major economies. Real yields on short-duration Treasuries remain positive while household cash buffers should outpace CPI.',
    source: 'Vault Seed Brief',
    content: `Executive Summary — December 2026

• Headline CPI Trend: Global headline inflation eased steadily through H2 2026, hovering near 2.5% YoY in the US and cooling further across emerging markets.
• Interest Rate Environment: Policy rates shifted toward a neutral corridor, keeping money market funds and Treasury bills yielding comfortably above trailing inflation.
• Personal Allocation Notes:
  1. Maintain 6 months of liquid emergency reserves in high-yield savings or T-bills to minimize real purchasing-power drag.
  2. Automate monthly equity index contributions to harness long-term compounding (target 7%–8% nominal annualized growth over 5+ year horizons).
  3. Review fixed-rate debt obligations before Q1 2027 fiscal resets.

Key Benchmark Formulas Verified via FinAgent:
• Real Return ≈ Nominal Yield − Inflation Rate
• $10,000 @ 8% compounded annually for 5 yrs = $14,693.28 (+46.93%)`,
  },
  {
    id: 'note-pakistan-rates-watch',
    title: 'PKT Market Hours & Regional Rate Watch',
    date: 'Dec 18, 2026',
    timestamp: new Date('2026-12-18T08:15:00Z').getTime(),
    tags: ['PKT', 'Forex', 'Rates'],
    snippet:
      'Asia/Karachi (PKT, UTC+5) overlaps with early European liquidity windows. Track year-end settlement deadlines prior to December 31.',
    source: 'Timezone Sync Note',
    content: `Regional Market Timing — UTC vs Asia/Karachi (PKT)

• Standard Offset: PKT is permanently UTC+05:00 (no daylight saving transition).
• PSX Regular Session: Mon–Fri 09:30–15:30 PKT (04:30–10:30 UTC).
• Overlap Note: US macro releases at 13:30 UTC appear at 18:30 PKT — ideal window for evening FX and bond-yield reviews.
• Year-End Reminder: Reconcile tax-loss harvesting and annual contribution caps before Dec 31, 2026 23:59 UTC.`,
  },
];

export const HERO_PROMPT_PRESETS: PromptPreset[] = [
  {
    id: 'preset-challenge',
    title: 'Run Challenge Scenario',
    prompt:
      'Search latest finance news, explain inflation via Wikipedia, calculate days left in Dec 2026, and save summary to notes.',
    tag: '5-Tool Chain',
    featured: true,
    isChallenge: true,
    tools: [
      'tavily_search',
      'wikipedia_search',
      'get_current_datetime',
      'safe_calculator',
      'manage_notes',
    ],
  },
  {
    id: 'preset-compound',
    title: 'Compound Interest Engine',
    prompt: 'Calculate $10,000 invested at 8% annual return for 5 years.',
    tag: 'Quant Engine',
    tools: ['compound_interest', 'safe_calculator'],
  },
  {
    id: 'preset-timezone',
    title: 'Timezone & Market Clock',
    prompt: 'Check current Date & Time in UTC and Asia/Karachi (PKT).',
    tag: 'UTC / PKT',
    tools: ['get_current_datetime'],
  },
  {
    id: 'preset-notes',
    title: 'Search Knowledge Vault',
    prompt: 'Search my saved notes for Dec 2026 inflation summary.',
    tag: 'Notes Vault',
    tools: ['manage_notes'],
  },
];

export const QUICK_FILTER_CHIPS: Array<{
  id: ToolId | 'all';
  label: string;
  templatePrompt: string;
}> = [
  { id: 'all', label: 'Auto Router', templatePrompt: '' },
  {
    id: 'tavily_search',
    label: 'Tavily News',
    templatePrompt: 'Search latest finance news on interest rates and inflation for Dec 2026',
  },
  {
    id: 'wikipedia_search',
    label: 'Wikipedia',
    templatePrompt: 'Explain inflation and monetary policy via Wikipedia',
  },
  {
    id: 'safe_calculator',
    label: 'AST Calc',
    templatePrompt: 'Calculate (14693.28 - 10000) / 10000 * 100',
  },
  {
    id: 'get_current_datetime',
    label: 'UTC / PKT',
    templatePrompt: 'Check current Date & Time in UTC and Asia/Karachi (PKT).',
  },
  {
    id: 'manage_notes',
    label: 'Notes Vault',
    templatePrompt: 'Search my saved notes for Dec 2026 inflation summary.',
  },
  {
    id: 'compound_interest',
    label: 'Compound',
    templatePrompt: 'Calculate $10,000 invested at 8% annual return for 5 years.',
  },
];
