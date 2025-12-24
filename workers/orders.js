const { createWorker } = require("./worker-template");
createWorker(process.env.ORDERS_QUEUE, process.env.ANYCROSS_ORDERS_URL);
