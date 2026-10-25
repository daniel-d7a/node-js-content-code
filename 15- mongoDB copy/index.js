import express from "express";
import { connectToMongoDB } from "./db.js";

import { ObjectId } from "mongodb";

const app = express();

app.get("/", async (req, res) => {
  const client = await connectToMongoDB();

  const db = client.db("sample_mflix");

  const movies = db.collection("movies");
  const comments = db.collection("comments");

  // const result = await comments
  //   .aggregate([
  //     { $limit: 10 },
  //     {
  //       $lookup: {
  //         from: "movies",
  //         localField: "movie_id",
  //         foreignField: "_id",
  //         as: "comment_movie",
  //       },
  //     },
  //     // { $unwind: "$comment_movie" },
  //     {
  //       $project: {
  //         text: 1,
  //         name: 1,
  //         "comment_movie.title": 1,
  //         "comment_movie.year": 1,
  //       },
  //     },
  //   ]).toArray()

  // const result = await movies
  //   .aggregate([
  //     { $match: { _id: new ObjectId("573a13a5f29313caabd159a9") } },
  //     {
  //       $lookup: {
  //         from: "comments",
  //         // localField: "_id",
  //         // foreignField: "movie_id",
  //         as: "movie_comments",
  //         let: { hamada: "$_id" },
  //         pipeline: [
  //           { $match: { $expr: { $eq: ["$movie_id", "$$hamada"] } } },
  //           { $sort: { date: -1 } },
  //           { $skip: 5 * ((Number(req.query.page) || 1) - 1) },
  //           { $limit: Number(req.query.page_size) || 10 },
  //         ],
  //       },
  //     },
  //   ])
  //   .toArray();


  const result = await comments.aggregate([
    { $limit: 10 },
    {
      $lookup: {
        from: "users",
        localField: "email",
        foreignField: "email",
        as: "comment_user"
      },
    },
  ]).toArray();

  // const data = []

  // for await (const r of result) {
  //   data.push({
  //     text : r.text,
  //     name: r.name,
  //     comment_movie: r.comment_movie.length ? {title: r.comment_movie[0].title, year:r.comment_movie[0].year }: null
  //   })
  // }

  res.json(result);
});

app.listen(3000, () => {
  console.log("server started on port 3000");
});
