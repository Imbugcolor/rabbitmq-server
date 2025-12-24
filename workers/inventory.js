const { createWorker } = require("./worker-template");
createWorker(process.env.INVENTORY_QUEUE, process.env.ANYCROSS_INVENTORY_URL);
