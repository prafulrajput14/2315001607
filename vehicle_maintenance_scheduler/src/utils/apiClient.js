require("dotenv").config();

const axios = require("axios");
const Log = require("../../../logging_middleware/logger");

const BASE_URL = "http://4.224.186.213/evaluation-service";

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    Authorization: `Bearer ${process.env.ACCESS_TOKEN}`
  }
});

async function getDepots() {
  await Log("backend", "info", "api", "fetching depots from test server");

  const res = await api.get("/depots");

  await Log("backend", "info", "api", "depots fetched successfully");

  return res.data.depots;
}

async function getVehicles() {
  await Log("backend", "info", "api", "fetching vehicles from test server");

  const res = await api.get("/vehicles");

  await Log("backend", "info", "api", "vehicles fetched successfully");

  return res.data.vehicles;
}

module.exports = {
  getDepots,
  getVehicles
};
console.log("TOKEN LOADED:", process.env.ACCESS_TOKEN?.slice(0, 30));