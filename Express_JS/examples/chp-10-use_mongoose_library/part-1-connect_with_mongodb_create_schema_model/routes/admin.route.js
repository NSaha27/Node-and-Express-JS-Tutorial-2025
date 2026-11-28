import { Router } from "express";
import { load404Page, loadHomePage } from "../controllers/admin.controller.js";

const adminRouter = new Router();

adminRouter.get("/", loadHomePage);
adminRouter.get("/404", load404Page);

export default adminRouter;