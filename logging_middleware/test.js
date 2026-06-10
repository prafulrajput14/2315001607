require("dotenv").config();

const Log = require("./logger");

async function test() {
  const result = await Log(
    "backend",
    "info",
    "utils",
    "logging middleware initialized successfully"
  );

  console.log(result);
}

test();