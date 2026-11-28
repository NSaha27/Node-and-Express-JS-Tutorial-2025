import mongoose from 'mongoose';
import { env } from "./validation.js";

async function connectdb(){
  try{
    const username = encodeURIComponent(env.DB_USERNAME);
    const password = encodeURIComponent(env.DB_PASSWORD);
    const dbname = encodeURIComponent(env.DB_NAME);
    const db_connecting_string = env.DB_CONNECTING_STRING.replace("username", username).replace("password", password);
    await mongoose.connect(db_connecting_string + dbname);
    console.log("Database connection established!");
  }catch(err){
    throw new Error("Database connection failed! error: " + err.message);
  }
}


export default connectdb;
