import { ObjectId } from 'mongodb';
import Posts from "../models/post.model.js";

async function loadCreatePostPage(req, res){
  const fileName = "createPost.ejs";
  try{
    const message = req.flash("message");
    return res.render(fileName, {pageURL: "/post/create-post", message: message});
  }catch(err){
    console.error(err.message);
    res.redirect("/404");
  }
}

async function handleCreatePost(req, res){
  const reqBody = req.body;
  if(reqBody.name.length === 0 || reqBody.email.length === 0 || reqBody.post_title.length === 0 || reqBody.post_description.length === 0 || reqBody.post_image.length === 0){
    req.flash("message", "All fields are required!");
    return res.redirect("/post/create-post");
  }
  // write other form-data validations here...
  const postToSave = {...reqBody, post_title: reqBody.post_title.toLowerCase()};
  try{
    const newPost = new Posts(postToSave);
    await newPost.save();
    req.flash("message", "A new post has been created!");
    return res.redirect("/post/create-post");
  }catch(err){
    console.error(err.message);
    res.redirect("/post/create-post");
  }
}

async function loadPostsPage(req, res){
  const fileName = "posts.ejs";
  try{
    const message = req.flash("message");
    const allPosts = await Posts.find({});
    return res.render(fileName, {pageURL: "/post/all-posts", message: message, posts: allPosts});
  }catch(err){
    console.error(err.message);
    res.redirect("/404");
  }
}

async function loadEditPostPage(req, res){
  const postId = req.params?.postId || null;
  if(!postId){
    return res.redirect("/post/all-posts");
  }
  const fileName = "editPost.ejs";
  try{
    const message = req.flash("message");
    const post = await Posts.findOne({_id: new ObjectId(postId)});
    return res.render(fileName, {pageURL: "/post/edit-post", message: message, post: post, postId: postId});
  }catch(err){
    console.error(err.message);
    res.redirect("/404");
  }
}

async function handleEditPost(req, res){
  const reqBody = req.body;
  if(reqBody.postId.length === 0 || reqBody.name.length === 0 || reqBody.email.length === 0 || reqBody.post_title.length === 0 || reqBody.post_description.length === 0 || reqBody.post_image.length === 0){
    req.flash("message", "All fields are required!");
    return res.redirect("/post/edit-post");
  }
  // write other form-data validations here...
  const postId = new ObjectId(reqBody.postId);
  const updatedPost = {name: reqBody.name, email: reqBody.email, post_title: reqBody.post_title, post_description: reqBody.post_description, post_image: reqBody.post_image};
  try{
    await Posts.findOneAndUpdate({_id: postId}, updatedPost);
    req.flash("message", "Your post has been updated!");
    return res.redirect("/post/all-posts");
  }catch(err){
    console.error(err.message);
    res.redirect("/post/edit-post");
  }
}

async function handleDeletePost(req, res){
  const reqBody = req.body;
  if(reqBody.postId.length === 0){
    return res.redirect("/post/all-posts");
  }
  const postId = new ObjectId(reqBody.postId);
  try{
    await Posts.findOneAndDelete({_id: postId});
    req.flash("message", "Your post has been deleted!");
    return res.redirect("/post/all-posts");
  }catch(err){
    console.error(err.message);
    res.redirect("/post/all-posts");
  }
}

export { handleCreatePost, handleEditPost, loadCreatePostPage, loadEditPostPage, loadPostsPage, handleDeletePost };
