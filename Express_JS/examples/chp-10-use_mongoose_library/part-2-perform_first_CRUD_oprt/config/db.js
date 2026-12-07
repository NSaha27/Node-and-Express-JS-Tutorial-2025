import mongoose from "mongoose";

let _db;

async function connectDB(){
  const username = encodeURIComponent(env.DB_USERNAME);
  const password = encodeURIComponent(env.DB_PASSWORD);
  try{
    _db = await mongoose.connect(env.DB_CONNECTING_STRING.replace("username", username).replace("password", password));
    console.log("Connected to database!");
  }catch(err){
    consol.error("Unable to connect to the database!");
    throw err;
  }
}

function getDB(){
  if(!_db){
    throw new Error("Database not connected!");
  }
  return _db;
}

export { connectDB, getDB };
