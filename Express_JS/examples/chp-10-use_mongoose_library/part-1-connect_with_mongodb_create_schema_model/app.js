import flash from "connect-flash";
import express from "express";
import session from "express-session";
import path from "node:path/posix";

import connectdb from "./config/db.js";
import { env } from "./config/validation.js";
import adminRouter from "./routes/admin.route.js";
import postRouter from "./routes/post.route.js";

const app = express();

app.set("view engine", "ejs");
app.set("views", "views");
app.use(express.static(path.resolve("public")));
app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(session({
  secret: env.SESSION_SECRET_KEY,
  cookie: {maxAge: 60 * 60 *1000, secure: false},
  resave: false,
  saveUninitialized: true,
}));
app.use(flash());

// other middlewares
app.use("/post", postRouter);
app.use("/", adminRouter);

const PORT = env.PORT || 8080;
const HOST = env.HOST || "localhost";

try{  
  await connectdb();
  app.listen(PORT, HOST, (err) => {
    if(err){
      throw new Error("Unable to start the server, error: " + err.message);
    }
    console.log(`Server started at http://${HOST}:${PORT}`);
  })
}catch(err){
  console.error(err.message);
  process.exit(1);
}