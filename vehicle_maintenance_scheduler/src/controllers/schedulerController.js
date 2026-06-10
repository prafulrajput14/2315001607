const Log = require("../../../logging_middleware/logger");
const { getDepots, getVehicles } = require("../utils/apiClient");
const findBestTasks = require("../utils/knapsack");

async function scheduleMaintenance(req, res) {
  try {
    await Log("backend", "info", "controller", "maintenance scheduling request received");

    const depots = await getDepots();
    const vehicles = await getVehicles();

    const result = [];

    for (const depot of depots) {
      const bestPlan = await findBestTasks(vehicles, depot.MechanicHours);

      result.push({
        depotId: depot.ID,
        mechanicHours: depot.MechanicHours,
        selectedTasks: bestPlan.selectedTasks,
        totalHours: bestPlan.totalHours,
        totalImpact: bestPlan.totalImpact
      });
    }

    await Log("backend", "info", "controller", "maintenance schedule generated");

    res.status(200).json({
      message: "vehicle maintenance schedule generated successfully",
      result
    });
  } catch (error) {
    await Log("backend", "error", "controller", error.message);

    res.status(500).json({
      message: "something went wrong while generating schedule",
      error: error.message
    });
  }
}

module.exports = {
  scheduleMaintenance
};