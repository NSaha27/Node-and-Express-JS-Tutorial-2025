import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  name: {type: String, minLength: 3, required: true},
  gender: {type: String, enum: {values: ['M', 'F', 'O']}, default: 'M', required: true},
  address: {type: String, minLength: 3, maxLength: 120, required: true},
  phone: {type: String, minLength: 10, maxLength: 14, required: true},
  email: {type: String, minLength: 5, required: true},
  password: {type: String, minLength: 8, required: true}
});

const User = mongoose.model("User", UserSchema);

export default User;