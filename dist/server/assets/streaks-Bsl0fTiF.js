import { t as todayKey, i as isHabitDone } from "./router-DWxXUZaw.js";
const subDays = (date, n) => {
  const d = new Date(date);
  d.setDate(d.getDate() - n);
  return d;
};
function calculateStreak(habit, logs) {
  let current = 0;
  let cursor = subDays(/* @__PURE__ */ new Date(), 1);
  const todayVal = logs[todayKey()]?.[habit.id];
  const todayDone = isHabitDone(habit, todayVal);
  while (true) {
    const k = todayKey(cursor);
    const v = logs[k]?.[habit.id];
    if (isHabitDone(habit, v)) {
      current += 1;
      cursor = subDays(cursor, 1);
    } else {
      break;
    }
  }
  if (todayDone) current += 1;
  const dates = Object.keys(logs).sort();
  let best = 0;
  let run = 0;
  let prev = null;
  for (const d of dates) {
    const v = logs[d]?.[habit.id];
    if (!isHabitDone(habit, v)) {
      run = 0;
      prev = d;
      continue;
    }
    if (prev) {
      const a = new Date(prev);
      const b = new Date(d);
      const diff = Math.round((b.getTime() - a.getTime()) / 864e5);
      if (diff === 1) run += 1;
      else run = 1;
    } else {
      run = 1;
    }
    if (run > best) best = run;
    prev = d;
  }
  if (current > best) best = current;
  return { current, best };
}
export {
  calculateStreak as c
};
