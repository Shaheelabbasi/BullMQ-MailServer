import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { Queue } from "bullmq";
import createRedisClient from "./config/redis.confg.js"
import { EmailWorker } from "./queue/email.queue.js";

dotenv.config();
const app = express();

app.use(express.json());
app.use(
  cors({
    origin: "*",
  })
);

/*
(async ()=>{
  //used IIFE for testing purposes
   await sendEmails("hh","email testing",'invitation',{
    fullName:"jkfjfsd",
    verificationLink:"http://testing.com"
   })
})()
*/
let redis=createRedisClient()

const emailSendingQueue = new Queue("emailQueue", {
  connection: redis,
});

app.post("/queue",async(req,res)=>{
    await emailSendingQueue.add("email",req.body)
   res.json({
    messsage:"added to queue "
   })
})

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`server is running on the PORT:${PORT}`);
});
