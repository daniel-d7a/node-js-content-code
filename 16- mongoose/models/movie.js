import mongoose from "mongoose";

const imdbSchema = new mongoose.Schema(
  {
    rating: Number,
    votes: Number,
    id: Number,
  },
  { _id: false },
);

const movieSchema = new mongoose.Schema(
  {
    genres: [String],
    title: String,
    year: Number,
    imdb: { type: imdbSchema, required: false },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
    methods: {
      changeTitle(newTitle) {
        return mongoose
          .model("Movie")
          .findByIdAndUpdate(this._id, { $set: { title: newTitle } });
      },
    },
    statics: {
      byYear(year) {
        return mongoose
          .model("Movie")
          .find({ year: year })
          .select("title year")
          .exec();
      },
    },
  },
);

movieSchema.virtual("comments", {
  ref: "Comment",
  localField: "_id",
  foreignField: "movie_id",
});

export const Movie = mongoose.model("Movie", movieSchema);
