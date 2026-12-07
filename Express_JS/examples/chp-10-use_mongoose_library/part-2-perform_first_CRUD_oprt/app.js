import express from "express";
import session from "express-session";
import path from "node:path/posix";

import { connectDB } from "./config/db.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(express.static(path.resolve("public")));
app.use(session({
  secret: env.SESSION_SECRET_KEY,
  resave: false,
  saveuninitialized: true,
  cookie: {
    httpOnly: true,
    maxAge: 60*60*1000
  }
}));
app.set("view engine", "ejs");
app.set("views", "views");
app.use(session({
  secret: env.SESSION_SECRET_KEY,
  resave: false,
  saveuninitialized: true,
  cookie: {
    httpOnly: true,
    maxAge: 60*60*1000
  }
}));

// middlewares
app.use();

const PORT = env.PORT || "8080";
const HOST = env.HOST || "localhost";

async function startServer(){
  try{
    await connectDB();
    app.listen(PORT, HOST, (err) => {
      if(err){
        throw new Error("Unable to start the server, error: " + err.message);
      }
      console.log(`Server was started at http://${HOST}:${PORT}`);
    })
  }catch(err){
    console.error(err.message);
    process.exit(1);
  }
}

await startServer();