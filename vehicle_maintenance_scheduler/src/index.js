require("dotenv").config();

const express = require("express");
const Log = require("../../logging_middleware/logger");
const schedulerRoutes = require("./routes/schedulerRoutes");

const app = express();

app.use(express.json());

app.use("/api/maintenance", schedulerRoutes);

app.get("/", async (req, res) => {
  await Log("backend", "info", "route", "health check route called");

  res.json({
    message: "vehicle maintenance scheduler is running"
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
  await Log("backend", "info", "service", `server started on port ${PORT}`);
});