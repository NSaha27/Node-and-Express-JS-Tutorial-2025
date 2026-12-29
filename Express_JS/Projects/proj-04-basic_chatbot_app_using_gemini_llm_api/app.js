import express from "express";
import {GoogleGenAI} from "@google/genai";

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  return res.status(200).json({message: "Welcome to my Tiny Chatbot!"});
});
app.get("/chat", (req, res) => {
  return res.status(200).json({message: "You can start a chat now"});
});
app.post("/chat", async(req, res) => {
  const {prompt} = req.body;
  if(prompt.length === 0){
    return res.status(401).json({error: "Invalid prompt, please enter a valid one!"});
  }
  try{
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });
    const response = await ai.interactions.create({
      model: "gemini-helium",
      input: prompt
    });
    
    res.status(200).json({response: response.output_text});
  }catch(err){
    console.log(err);
    
    res.status(500).json({error: "Unable to process your request, error: " + err.message});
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
  })
}catch(err){
  console.error(err);
  process.exit(1);
}