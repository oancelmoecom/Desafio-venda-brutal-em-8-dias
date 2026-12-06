export type SectionId =
  | 'inicio'
  | 'regras'
  | 'dia-1'
  | 'dia-2'
  | 'dia-3'
  | 'dia-4'
  | 'dia-5'
  | 'dia-6'
  | 'dia-7'
  | 'dia-8'
  | 'prompts'
  | 'scripts'
  | 'trafego'
  | 'bonus'
  | 'biblioteca'
  | 'proximo-passo';

export const VALID_SECTION_IDS: readonly SectionId[] = [
  'inicio',
  'regras',
  'dia-1',
  'dia-2',
  'dia-3',
  'dia-4',
  'dia-5',
  'dia-6',
  'dia-7',
  'dia-8',
  'prompts',
  'scripts',
  'trafego',
  'bonus',
  'biblioteca',
  'proximo-passo',
];

const SECTION_ID_SET = new Set<string>(VALID_SECTION_IDS);

export function isSectionId(value: string): value is SectionId {
  return SECTION_ID_SET.has(value);
}

export interface ExecutionDayRow {
  day: number;
  posts: number;
  views: number;
  clicks: number;
  conversations: number;
  sales: number;
  revenue: number;
  fees: number;
  costs: number;
  refunds: number;
}

export const DAY_REQUIRED_TASKS: Record<number, string[]> = {
  1: ['d1-t1', 'd1-t2', 'd1-t3'],
  2: ['d2-t1', 'd2-t2', 'd2-t3'],
  3: ['d3-t1', 'd3-t2', 'd3-t3'],
  4: ['d4-t1', 'd4-t2', 'd4-t3'],
  5: ['d5-t1', 'd5-t2', 'd5-t3'],
  6: ['d6-t1', 'd6-t2', 'd6-t3'],
  7: ['d7-t1', 'd7-t2', 'd7-t3'],
  8: ['d8-t1', 'd8-t2', 'd8-t3'],
};

export function isDayCompleted(dayNumber: number, completedTasks: string[]): boolean {
  const required = DAY_REQUIRED_TASKS[dayNumber];
  if (!required || required.length === 0) return false;
  const set = new Set(completedTasks);
  return required.every((taskId) => set.has(taskId));
}

export function isDayUnlocked(dayNumber: number, completedTasks: string[]): boolean {
  if (dayNumber <= 1) return true;
  if (dayNumber > 8) return false;
  for (let d = 1; d < dayNumber; d++) {
    if (!isDayCompleted(d, completedTasks)) {
      return false;
    }
  }
  return true;
}

export function isChallengeCompleted(completedTasks: string[]): boolean {
  for (let d = 1; d <= 8; d++) {
    if (!isDayCompleted(d, completedTasks)) {
      return false;
    }
  }
  return true;
}

export function isSectionUnlocked(sectionId: SectionId, completedTasks: string[]): boolean {
  if (sectionId.startsWith('dia-')) {
    const dayNum = Number(sectionId.replace('dia-', ''));
    return isDayUnlocked(dayNum, completedTasks);
  }
  if (sectionId === 'proximo-passo') {
    return isChallengeCompleted(completedTasks);
  }
  return true;
}

export interface ProgressSummary {
  completedDaysCount: number;
  totalDays: number;
  completedTasksCount: number;
  totalTasksCount: number;
  percent: number;
  currentDay: number;
  challengeCompleted: boolean;
}

export function calculateProgressSummary(completedTasks: string[]): ProgressSummary {
  const validIds = new Set(Object.values(DAY_REQUIRED_TASKS).flat());
  const uniqueCompleted = new Set(completedTasks.filter((id) => validIds.has(id)));
  const totalTasksCount = validIds.size;
  const completedTasksCount = uniqueCompleted.size;

  let completedDaysCount = 0;
  let currentDay = 1;

  for (let d = 1; d <= 8; d++) {
    if (isDayCompleted(d, completedTasks) && isDayUnlocked(d, completedTasks)) {
      completedDaysCount++;
      if (d < 8) {
        currentDay = d + 1;
      } else {
        currentDay = 8;
      }
    } else {
      currentDay = d;
      break;
    }
  }

  const percent = totalTasksCount === 0 ? 0 : Math.round((completedTasksCount / totalTasksCount) * 100);
  return {
    completedDaysCount,
    totalDays: 8,
    completedTasksCount,
    totalTasksCount,
    percent,
    currentDay,
    challengeCompleted: isChallengeCompleted(completedTasks),
  };
}

export function createInitialExecutionLog(): ExecutionDayRow[] {
  return Array.from({ length: 8 }, (_, idx) => ({
    day: idx + 1,
    posts: 0,
    views: 0,
    clicks: 0,
    conversations: 0,
    sales: 0,
    revenue: 0,
    fees: 0,
    costs: 0,
    refunds: 0,
  }));
}

export function calculateNetSaleReceipt(
  receivedAmount: number,
  fees: number,
  directCosts: number,
  applicableTaxes: number,
): number {
  return Number((receivedAmount - fees - directCosts - applicableTaxes).toFixed(2));
}

export function calculateRowRates(row: ExecutionDayRow): {
  clickRate: number | null;
  conversionRate: number | null;
  estimatedBalance: number;
} {
  const clickRate = row.views > 0 ? Number(((row.clicks / row.views) * 100).toFixed(2)) : null;
  const conversionRate = row.clicks > 0 ? Number(((row.sales / row.clicks) * 100).toFixed(2)) : null;
  const estimatedBalance = Number((row.revenue - row.fees - row.costs - row.refunds).toFixed(2));
  return { clickRate, conversionRate, estimatedBalance };
}

export function toggleTaskInList(completedTasks: string[], taskId: string): string[] {
  const validIds = new Set(Object.values(DAY_REQUIRED_TASKS).flat());
  if (!validIds.has(taskId)) return completedTasks;
  const set = new Set(completedTasks.filter((id) => validIds.has(id)));
  if (set.has(taskId)) {
    set.delete(taskId);
  } else {
    set.add(taskId);
  }
  return Array.from(set);
}
