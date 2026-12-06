import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DAY_REQUIRED_TASKS,
  calculateNetSaleReceipt,
  calculateProgressSummary,
  calculateRowRates,
  createInitialExecutionLog,
  isChallengeCompleted,
  isDayCompleted,
  isDayUnlocked,
  isSectionUnlocked,
  toggleTaskInList,
} from './progression';

test('Day 1 is unlocked initially and Day 2-8 are locked', () => {
  assert.equal(isDayUnlocked(1, []), true);
  assert.equal(isDayUnlocked(2, []), false);
  assert.equal(isDayUnlocked(8, []), false);
  assert.equal(isSectionUnlocked('biblioteca', []), true);
  assert.equal(isSectionUnlocked('proximo-passo', []), false);
});

test('Completing all Day 1 tasks unlocks Day 2 only, keeping Day 3 locked', () => {
  const d1 = DAY_REQUIRED_TASKS[1];
  assert.equal(isDayCompleted(1, d1), true);
  assert.equal(isDayUnlocked(2, d1), true);
  assert.equal(isDayUnlocked(3, d1), false);
});

test('Cannot skip ahead even if later task IDs are manually injected', () => {
  const cheatedTasks = [...DAY_REQUIRED_TASKS[2]];
  assert.equal(isDayUnlocked(2, cheatedTasks), false);
  assert.equal(isDayUnlocked(3, cheatedTasks), false);
  assert.equal(isChallengeCompleted(cheatedTasks), false);
});

test('Completing all 8 days unlocks proximo-passo and marks challenge complete', () => {
  const allTasks = Object.values(DAY_REQUIRED_TASKS).flat();
  assert.equal(isChallengeCompleted(allTasks), true);
  assert.equal(isSectionUnlocked('proximo-passo', allTasks), true);

  const summary = calculateProgressSummary(allTasks);
  assert.equal(summary.completedDaysCount, 8);
  assert.equal(summary.percent, 100);
  assert.equal(summary.challengeCompleted, true);
});

test('Toggle task adds and removes task cleanly', () => {
  const afterAdd = toggleTaskInList([], 'd1-t1');
  assert.deepEqual(afterAdd, ['d1-t1']);
  const afterRemove = toggleTaskInList(afterAdd, 'd1-t1');
  assert.deepEqual(afterRemove, []);
});

test('Zero-denominator safety for CTR and Conversion rates (page 22 rule)', () => {
  const row = createInitialExecutionLog()[0];
  const zeroRates = calculateRowRates(row);
  assert.equal(zeroRates.clickRate, null);
  assert.equal(zeroRates.conversionRate, null);
  assert.equal(zeroRates.estimatedBalance, 0);

  const activeRates = calculateRowRates({
    ...row,
    views: 1000,
    clicks: 50,
    sales: 2,
    revenue: 78,
    fees: 10,
    costs: 8,
    refunds: 0,
  });
  assert.equal(activeRates.clickRate, 5);
  assert.equal(activeRates.conversionRate, 4);
  assert.equal(activeRates.estimatedBalance, 60);
});

test('Net sale receipt matches page 9 formula (R$ 39 - R$ 5 - R$ 4 = R$ 30)', () => {
  assert.equal(calculateNetSaleReceipt(39, 5, 4, 0), 30);
});
