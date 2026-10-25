import express from "express";
import { connectToMongoDB } from "./db.js";

const app = express();

app.get("/", async (req, res) => {
  const client = await connectToMongoDB();

  const db = client.db("sample_mflix");

  const movies = db.collection("movies");

  // const data = await movies
  //   .aggregate([
  //     { $match: { genres: "Comedy" } },
  //     { $sort: { year: -1 } },
  //     { $project: { title: 1, year: 1 } },
  //     { $limit: 20 },
  //   ])
  // .toArray();

  const data = movies
    .find({ title: { $regex: "^Transformers" } })
    .project({ title: 1, year: 1 })
    .sort({ year: -1 });

  const result = [];
  
  for await (const m of data) {
    result.push(m);
  }

  // const comments = db.collection("comments");

  // const data = await comments.findOne({
  //   _id: new ObjectId("6acfcd1b5db29a410eccee6c"),
  // });

  // const data = await comments.insertOne({
  //   name: "eyad",
  //   email: "eyad@test.com",
  //   text: "amazing movie",
  // });

  res.json(result);
});

app.listen(3000, () => {
  console.log("server started on port 3000");
});
