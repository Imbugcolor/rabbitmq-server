const { createWorker } = require("./worker-template");
createWorker(process.env.CUSTOMERS_QUEUE, process.env.ANYCROSS_CUSTOMERS_URL);
