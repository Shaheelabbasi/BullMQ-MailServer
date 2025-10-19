import { Queue, Worker, QueueEvents } from "bullmq";
import createRedisClient from "../config/redis.confg.js"
import { EmailProcessor } from "../processor/email.processor.js";

const redis = createRedisClient();



export const EmailWorker = new Worker(
  "emailQueue",
  async (job) => {
    try {
      await EmailProcessor(job.data);
    } catch (error) {
      console.error(`Error in job ${job.id}:`, error);
      throw error;
    }
  },
  { connection: redis }
);


