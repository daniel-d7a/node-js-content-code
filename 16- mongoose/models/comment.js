import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
  name: String,
  email: String,
  text: String,
  date: Date,
  movie_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Movie",
  },
});

export const Comment = mongoose.model("Comment", commentSchema);
