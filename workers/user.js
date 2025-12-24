const { createWorker } = require("./worker-template");
createWorker(process.env.USER_QUEUE, process.env.ANYCROSS_USER_URL);
