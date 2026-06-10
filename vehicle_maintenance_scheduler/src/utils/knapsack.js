const Log = require("../../../logging_middleware/logger");

async function findBestTasks(vehicles, capacity) {
  await Log("backend", "info", "utils", "starting vehicle task selection");

  const n = vehicles.length;
  const dp = Array.from({ length: n + 1 }, () =>
    Array(capacity + 1).fill(0)
  );

  for (let i = 1; i <= n; i++) {
    const duration = vehicles[i - 1].Duration;
    const impact = vehicles[i - 1].Impact;

    for (let hours = 0; hours <= capacity; hours++) {
      dp[i][hours] = dp[i - 1][hours];

      if (duration <= hours) {
        const includeTask = impact + dp[i - 1][hours - duration];
        dp[i][hours] = Math.max(dp[i][hours], includeTask);
      }
    }
  }

  let hoursLeft = capacity;
  const selectedTasks = [];
  let totalHours = 0;

  for (let i = n; i > 0; i--) {
    if (dp[i][hoursLeft] !== dp[i - 1][hoursLeft]) {
      const task = vehicles[i - 1];

      selectedTasks.push(task.TaskID);
      totalHours += task.Duration;
      hoursLeft -= task.Duration;
    }
  }

  await Log("backend", "info", "utils", "vehicle task selection completed");

  return {
    selectedTasks: selectedTasks.reverse(),
    totalImpact: dp[n][capacity],
    totalHours
  };
}

module.exports = findBestTasks;