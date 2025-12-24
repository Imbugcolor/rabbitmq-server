const amqp = require("amqplib");
const axios = require("axios");

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function createWorker(queueName, targetUrl) {
  const url = `amqp://${process.env.RABBITMQ_USER}:${process.env.RABBITMQ_PASS}`
            + `@${process.env.RABBITMQ_HOST}:${process.env.RABBITMQ_PORT}`;

  const conn = await amqp.connect(url);
  const channel = await conn.createChannel();

  channel.prefetch(1);
  console.log(`[WORKER][${queueName}] STARTED`);

  channel.consume(queueName, async msg => {
    if (!msg) return;

    const data = JSON.parse(msg.content.toString());
    const retryInfo = msg.properties.headers["x-death"];
    const retryCount = retryInfo ? retryInfo[0].count : 0;

    console.log(`[${queueName}] Processing, retry=${retryCount}`);

    try {
      // Clone header để không sửa trực tiếp đối tượng cũ
      let headers = { ...data.headers };

      // ❌ Những header KHÔNG ĐƯỢC GỬI SANG ANYCROSS:
      delete headers["host"];
      delete headers["Host"];

      delete headers["content-length"];
      delete headers["Content-Length"];

      delete headers["accept-encoding"];
      delete headers["Accept-Encoding"];

      // (Tùy chọn) nếu bạn không muốn gửi HMAC sang Anycross:
      delete headers["x-haravan-hmacsha256"];
      delete headers["X-Haravan-Hmacsha256"];

      // 🟢 Đảm bảo Content-Type đúng chuẩn JSON
      headers["Content-Type"] = "application/json";

      // Gửi tới Anycross
      await axios.post(targetUrl, data.body, { headers });
      console.log(`[${queueName}] OK -> wait 10s`);
      await sleep(10000);

      channel.ack(msg);
    } catch (err) {
      console.error(`[${queueName}] ERROR:`, err.message);

      if (retryCount >= 5) {
        console.log(`[${queueName}] Retry exceeded → DLQ`);
        return channel.reject(msg, false); // sent to DLQ
      }

      channel.nack(msg, false, true); // retry
    }
  });
}

module.exports = { createWorker };
