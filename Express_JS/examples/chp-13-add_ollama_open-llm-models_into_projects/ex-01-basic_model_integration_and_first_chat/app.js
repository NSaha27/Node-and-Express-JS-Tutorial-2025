import express from "express";
import session from "express-session";
import flash from "connect-flash";

import {Ollama} from "ollama";

const app = express();

app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(session({
  secret: process.env.SESSION_SECRET_KEY,
  resave: false,
  saveUninitialized: true,
  cookie: {httpOnly: true, maxAge: 1000*60*60}
}));
app.use(flash());

app.set("view engine", "ejs");
app.set("views", "views");

app.get("/", async(req, res) => {
  const fileName = "index.ejs";
  try{
    const message = req.flash("message") || "";
    const response = req.flash("response") || "";
    res.render(fileName, {message: message, response: response});
  }catch(err){
    console.error("Unable to load the page, error: " + err.message);
    res.redirect("/404");
  }
});
app.post("/", async(req, res) => {
  const reqBody = req.body;
  if(reqBody.prompt.length === 0){
    req.flash("message", "Please enter a valid prompt!");
    return res.redirect("/");
  }
  try{
    const ollama = new Ollama();
    const message = {role: "user", content: reqBody.prompt};
    const response = await ollama.chat({
      model: "llama3.2",
      messages: [message],
      stream: true,
    });
    let tokens = "";
    for await(let part of response){
      tokens += part.message.content;
    }
    req.flash("response", tokens);
    res.redirect("/");
  }catch(err){
    console.error(err);
    req.flash("message", "Unable to process the request!");
    res.redirect("/");
  }
});

const PORT = process.env.PORT || 8080;
const HOST = process.env.HOST || "localhost";

try{
  app.listen(PORT, HOST, (err) => {
    if(err){
      throw new Error(`Unable to connect to the server, error: ${err.message}!`);
    }
    console.log(`Server was started at http://${HOST}:${PORT}`);
  })
}catch(err){
  console.error(err);
  process.exit(1);
}