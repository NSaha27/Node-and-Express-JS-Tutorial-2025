import mongoose from "mongoose";

import {env} from "./validation.js";

async function connectDB(){
  const db_connecting_string = env.DB_CONNECTING_STRING;
  const db_username = encodeURIComponent(env.DB_USERNAME);
  const db_password = encodeURIComponent(env.DB_PASSWORD);
  const db_name = encodeURIComponent(env.DB_NAME);
  db_connecting_string.replace("username", db_username).replace("password", db_password);

  // --- now design models --- 
  
  try{
    await mongoose.connect(db_connecting_string + db_name);
    console.log("Success, database connection established!");
  }catch(err){
    throw new Error(`Unable to connect to the database, error: ${err.message}`);
  }
}

export default connectDB;