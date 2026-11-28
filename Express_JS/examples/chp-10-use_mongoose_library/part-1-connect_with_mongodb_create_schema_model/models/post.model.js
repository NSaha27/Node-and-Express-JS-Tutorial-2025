import mongoose from "mongoose";

// schema design
const PostSchema = new mongoose.Schema({
  name: {type: String, required: true},
  email: {type: String, required: true, unique: true},
  post_title: {type: String, required: true},
  post_description: {type: String, required: true, min: 3, max: 512},
  post_image: {type: String, required: false},
  createdAt: {type: Date, default: Date.now()},
  updatedAt: {type: Date, default: Date.now()}
})

PostSchema.pre(["save", "create", "updateOne", "findOneAndUpdate"], function(){
  this.updatedAt = {default: Date.now()};
});

const Posts = mongoose.model("Post", PostSchema);

export default Posts;