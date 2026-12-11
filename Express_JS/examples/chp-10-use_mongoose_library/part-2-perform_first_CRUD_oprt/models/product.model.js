import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema({
  title: {type: String, minLength: 3, required: true},
  sku: {type: String, minLength: 10, required: true},
  category: {type: String, enum: {values: ['saree', 'kurti', 'churidar', 'shirt', 'tshirt', 'jeans', 'trousers', 'kids wear', 'inners']}, default: 'saree', required: true},
  description: {type: String, minLength: 10, maxLength: 255, required: true},
  price: {type: Number, min: 0, required: true},
  image: {type: String, default: undefined},
  stock: {type: Number, default: 0}
});

const Product = mongoose.model("Product", ProductSchema);

export default Product;