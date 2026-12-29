import express from "express";
import session from "express-session";
import flash from "connect-flash";

import adminRouter from "./routes/admin.routes.js";
import userRouter from "./routes/user.routes.js"; 
import {env} from "./config/validation.js";
import connectDB from "./config/db.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({extended: true}));

app.use(session({
  secret: process.env.SESSION_SECRET_KEY,
  resave: false,
  saveUninitialized: true,
  cookie: {
    httpOnly: true,
    maxAge: 60*60*1000
  }
}));
app.set("view engine", "ejs");
app.set("views", "views");
app.use(flash());

app.use("/admin", adminRouter);
app.use("/user", userRouter);

const PORT = env.PORT || 8080;
const HOST = env.HOST || "localhost";
try{
  await connectDB();
  app.listen(PORT, HOST, (err) => {
    if(err){
      throw new Error(`Unable to start the server, error: ${err.message}`);
    }
    console.log(`server started at http://${HOST}:${PORT}`);
  })
}catch(err){
  console.error(err);
  process.exit(1);
}