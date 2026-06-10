const express = require("express");
const { scheduleMaintenance } = require("../controllers/schedulerController");

const router = express.Router();

router.get("/schedule", scheduleMaintenance);

module.exports = router;