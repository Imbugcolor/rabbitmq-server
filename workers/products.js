const { createWorker } = require("./worker-template");
createWorker(process.env.PRODUCTS_QUEUE, process.env.ANYCROSS_PRODUCTS_URL);
