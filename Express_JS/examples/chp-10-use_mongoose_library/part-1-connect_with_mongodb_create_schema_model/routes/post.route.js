import { Router } from "express";

import { handleCreatePost, handleDeletePost, handleEditPost, loadCreatePostPage, loadEditPostPage, loadPostsPage } from "../controllers/post.controller.js";

const postRouter = new Router();

postRouter.get("/create-post", loadCreatePostPage);
postRouter.post("/create-post", handleCreatePost);
postRouter.get("/all-posts", loadPostsPage);
postRouter.get("/edit-post/:postId", loadEditPostPage);
postRouter.post("/edit-post", handleEditPost);
postRouter.post("/delete-post", handleDeletePost);

export default postRouter;