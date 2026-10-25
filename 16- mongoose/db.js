import mongoose from "mongoose";
import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);

//"mongodb+srv://eyadabdou862_db_user:gCFE5ErFEuqpxuhY@cluster0.7ydovw8.mongodb.net",

// mongoose.connect(
//   "mongodb+srv://eyadabdou862_db_user:gCFE5ErFEuqpxuhY@cluster0.7ydovw8.mongodb.net",
// );

async function connectDB() {
  await mongoose.connect(
    "mongodb+srv://eyadabdou862_db_user:gCFE5ErFEuqpxuhY@cluster0.7ydovw8.mongodb.net/sample_mflix",
  );

  console.log("db running");
}

connectDB().catch((err) => console.log(err));
