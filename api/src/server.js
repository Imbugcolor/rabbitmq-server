const express = require("express");
const amqp = require("amqplib");

const QUEUE_MAP = {
  orders: process.env.ORDERS_QUEUE,
  products: process.env.PRODUCTS_QUEUE,
  customers: process.env.CUSTOMERS_QUEUE,
  inventorylocationbalances: process.env.INVENTORY_QUEUE,
  user: process.env.USER_QUEUE
};

const {
  RABBITMQ_HOST,
  RABBITMQ_PORT,
  RABBITMQ_USER,
  RABBITMQ_PASS,
} = process.env;

const RABBIT_URL = `amqp://${RABBITMQ_USER}:${RABBITMQ_PASS}@${RABBITMQ_HOST}:${RABBITMQ_PORT}`;

let channel;

async function initRabbit() {
  let connected = false;

  while (!connected) {
    try {
      console.log("[API] Connecting RabbitMQ...");
      const conn = await amqp.connect(RABBIT_URL);
      channel = await conn.createChannel();
      connected = true;
      console.log("[API] RabbitMQ connected");

    } catch (err) {
      console.log("[API] RabbitMQ not ready, retrying in 3s...");
      await new Promise(res => setTimeout(res, 3000));
    }
  }

  // Create queues
  for (const topic of Object.keys(QUEUE_MAP)) {
    const queue = QUEUE_MAP[topic];
    const dlq = `${queue}.dlq`;

    await channel.assertQueue(dlq, {
      durable: true,
      arguments: { "x-queue-type": "quorum" }
    });

    await channel.assertQueue(queue, {
      durable: true,
      arguments: {
        "x-queue-type": "quorum",
        "x-dead-letter-exchange": "",
        "x-dead-letter-routing-key": dlq
      }
    });
  }

  console.log("[API] All queues + DLQ created");
}


const app = express();
app.use(express.json({ limit: '10mb' }));

app.post("/webhook", async (req, res) => {
  const topicHeader = req.headers["x-haravan-topic"] || "";
  const topic_parent = topicHeader.split("/")[0];
  const targetQueue = QUEUE_MAP[topic_parent] || null;

  if (!targetQueue) {
    return res.status(400).send("Unknown topic");
  }

  const msg = {
    headers: req.headers,
    body: req.body
  };

  channel.sendToQueue(
    targetQueue,
    Buffer.from(JSON.stringify(msg)),
    { persistent: true }
  );

  res.send("OK");
});

(async () => {
  await initRabbit();
  app.listen(3000, "0.0.0.0", () => console.log("[API] listening on 3000"));
})();

