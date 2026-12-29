import express from "express";
import {GoogleGenAI} from "@google/genai";

const app = express();

app.use(express.json());
app.use(express.urlencoded({extended: true}));

app.get("/", (req, res) => {
  res.write("Welcome to 'Prompt Using Google Gemini Model' App!");
  res.end();
});
app.post("/", async(req, res) => {
  const reqBody = req.body;
  if(reqBody.prompt.length === 0){
    res.write("Please enter a prompt!");
    return res.end();
  }
  try{
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });
    const stream = await ai.interactions.create({
      model: "gemini-3.6-flash",
      input: reqBody.prompt,
      stream: true
    });
    
    for await (const event of stream) {
      if(Object.hasOwn(event, "delta")){
        console.log(event.delta.text);
      }else{
        continue;
      }
    }
    res.end();
  }catch(err){
    console.error(err.message);
    res.end();
  }
})


const PORT = process.env.PORT || 8080;
const HOST = process.env.HOST || "localhost";
try{
  app.listen(PORT, HOST, (err) => {
    if(err){
      throw new Error(`Unable to start the server, error: ${err.message}`);
    }
    console.log(`Server started at http://${HOST}:${PORT}`);
  });
}catch(err){
  console.error(err);
  process.exit(1);
}