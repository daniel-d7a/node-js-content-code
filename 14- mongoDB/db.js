import { MongoClient } from "mongodb";

import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const client = new MongoClient(
  "mongodb+srv://eyadabdou862_db_user:rpVUbZNfZRu2c2q2@cluster0.7ydovw8.mongodb.net",
);

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}

// Call this only when your application terminates
export async function disconnectFromMongoDB() {
  await client.close();
}
