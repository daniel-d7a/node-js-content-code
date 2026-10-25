import express from "express";
import "./db.js";
import { Movie } from "./models/movie.js";
import { Comment } from "./models/comment.js";

const app = express();

app.get("/", async (req, res) => {
  // const result = await User.findById("6ad8edc5b4ca73865834fadc");

  // const result = await User.insertOne({
  //   email: "eyad@test.com",
  //   name: "e",
  //   password: "12345678",
  // });

  // const result = await Movie.aggregate([
  //   { $limit: 10 },
  //   {
  //     $lookup: {
  //       from: "comments",
  //       localField: "_id",
  //       foreignField: "movie_id",
  //       as: "movie_comments"
  //   }}
  // ])

  // LSM tree
  // B tree

  const result = await Movie.find()
    .where("_id")
    .equals("573a13a5f29313caabd159a9")
    .populate({
      path: "comments",
      limit: 10,
      select: "text"
    })
    .exec();

  // const result = await Comment.find()
  //   .where("movie_id")
  //   .equals("573a13a5f29313caabd159a9")
  //   // .limit(10)
  //   // .populate("movie_id", "title year -_id")
  //   .exec();

  // const m = new Movie()

  // const newMovie = new Movie({
  //   title: "spiderman into the spiderverse",
  //   year: 2019,
  //   genres: ["animation", "thriller"],
  // });

  // const newMovie = await Movie.findOne({
  //   name: "spiderman into the spiderverse",
  // }).exec();

  // await newMovie.save();

  // const result = await Movie.byYear(2019);

  // const result = await Movie.findById("573a1390f29313caabcd42e8");

  // await result.changeTitle("test change title")

  // let query = Movie.find();

  // if (req.query.limit) {
  //   query = query.limit(10);
  // } else {
  //   query = query.limit(2);
  // }

  // const result = await query.exec();

  res.json(result);
});

app.listen(3000, () => {
  console.log("server started on port 3000");
});
