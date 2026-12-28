import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import Product from "../models/product.model.js";
import User from "../models/user.model.js";

async function loadAdminSignupPage(req, res){
  const adminId = res.locals?.userId || null;
  if(adminId){
    return res.redirect("/admin/dashboard");
  }
  const fileName = "signup.ejs";
  try{
    const message = req.flash("message") || "";
    res.render(fileName, {pageURL: "/admin/signup", message: message});
  }catch(err){
    console.error("*unable to load the admin signup page, error: " + err.message);
    res.redirect("/404");
  }
}

async function handleAdminSignup(req, res){
  const reqBody = req.body;
  if(reqBody.name.length === 0 || reqBody.gender.length === 0 || reqBody.address.length === 0 || reqBody.phone.length === 0 || reqBody.email.length === 0 || reqBody.password.length === 0 || reqBody["confirm-password"].length === 0){
    req.flash("message", "*all fields are required!");
    return res.redirect("/admin/signup");
  }
  if(reqBody.password !== reqBody["confirm-password"]){
    req.flash("message", "*password and confirm password must be same");
    return res.redirect("/admin/signup");
  }
  try{
    const adminFound = await User.find({phone: reqBody.phone, email: reqBody.email});
    if(adminFound){
      req.flash("message", "*admin already registered!");
      return res.redirect("/admin/signup");
    }
    const saltRound = 10;
    const encryptedPassword = await bcrypt.hash(reqBody.password, saltRound);
    const result = await User.insertOne({name: reqBody.name, gender: reqBody.gender, address: reqBody.address, phone: reqBody.phone, email: reqBody.email, password: encryptedPassword, role: "admin", cart: []});
    req.flash("message", `*registration successful! your admin Id is "${result.insertedId}"`);
    res.redirect("/admin/login");
  }catch(err){
    console.error(err.message);
    req.flash("message", "*unable to register the admin!");
    res.redirect("/admin/signup");
  }
}

async function loadAdminLoginPage(req, res){
  const adminId = res.locals?.userId || null;
  if(adminId){
    res.redirect("/admin/dashboard");
  }
  const fileName = "login.ejs";
  try{
    const message = req.flash("message") || "";
    res.render(fileName, {pageURL: "/admin/login", message: message});
  }catch(err){
    console.error("*unable to load the admin login page, error: " + err.message);
    res.redirect("/404");
  }
}

async function handleAdminLogin(req, res){
  const reqBody = req.body;
  if(reqBody.userId.length === 0 || reqBody.password.length === 0){
    req.flash("message", "*all fields are required!");
    return res.redirect("/admin/login");
  }
  if(!mongoose.Types.ObjectId.isValid(reqBody.userId)){
    req.flash("message", "*invalid admin Id!");
    return res.redirect("/admin/login");
  }
  try{
    const admin = await User.find({_id: new mongoose.Types.ObjectId(reqBody.userId)});
    if(!admin){
      req.flash("message", "*no such user found!");
      return res.redirect("/admin/login");
    }
    const isPswMatched = await bcrypt.compare(reqBody.password, admin.password);
    if(!isPswMatched){
      req.flash("message", "*invalid Id or Password!");
      return res.redirect("/admin/login");
    }
    const token = jwt.sign({userId: reqBody.userId}, env.JWT_SECRET_KEY, {algorithm: "HS256"});
    req.session.token = token;
    req.flash("message", `*login successful, welcome back "${admin.name}"`);
    res.redirect("/admin/dashboard");
  }catch(err){
    console.error(err.message);
    req.flash("message", "*login failed!");
    res.redirect("/admin/login");
  }
}

async function loadAdminDashboardPage(req, res){
  const adminId = res.locals?.userId || null;
  if(!adminId){
    req.flash("message", "Please log in at first!");
    return res.redirect("/admin/login");
  }
  const fileName = "dashboard.ejs";
  try{
    const message = req.flash("message") || "";
    res.render(fileName, {pageURL: "/admin/dashboard", message: message});
  }catch(err){
    console.error("*unable to load the admin dahsboard page, error: " + err.message);
    res.redirect("/404");
  }
}

async function loadAddProductPage(req, res){
  const adminId = res.locals?.userId || null;
  if(!adminId){
    req.flash("message", "*please login at first!");
    return res.redirect("/admin/login");
  }
  const fileName = "addProduct.ejs";
  try{
    const message = req.flash("message");
    res.render(fileName, {pageURL: "/admin/add-product", message: message});
  }catch(err){
    console.error("*unable to load the add product page, error: " + err.message);
    res.redirect("/404");
  }
}

async function handleAddProduct(req, res){
  const reqBody = req.body;
  if(reqBody.title.length === 0 || reqBody.sku.length === 0 || reqBody.category.length === 0 || reqBody.description.length === 0 || reqBody.price.length === 0 || reqBody.image.length === 0 || reqBody.stock.length === 0){
    req.flash("message", "*all fields are required!");
    return res.redirect("/admin/add-product");
  }
  try{
    const productFound = await Product.findOne({_id: new mongoose.Types.ObjectId(reqBody._id)});
    if(productFound){
      req.flash("message", "*product already exists!");
      return res.redirect("/admin/add-product");
    }
    const result = await Product.insertOne(reqBody);
    req.flash("message", `*product (Id: ${result.insertedId}) has been added!`);
    res.redirect("/admin/add-product");
  }catch(err){
    console.error(err.message);
    req.flash("message", "*unable to add the product!");
    res.redirect("/admin/add-product");
  }
}

async function loadEditProductPage(req, res){
  const adminId = res.locals?.userId || null;
  if(!adminId){
    req.flash("message", "*please log in at first!");
    return res.redirect("/admin/login");
  }
  const id = req.query("id");
  let product;
  try{
    product = await Product.findOne({_id: new mongoose.Types.ObjectId(id)});
  }catch(err){
    console.error("*unable to find the product, error: ", err.message);
    return res.redirect("/products");
  }
  const fileName = "editProduct.ejs";
  try{
    const message = req.flash("message") || "";
    res.render(fileName, {pageURL: "/admin/edit-product", message: message, product: product});
  }catch(err){
    console.error("*unable to load the page, error: ", err.message);
    res.redirect("/404");
  }
}

async function handleEditProduct(req, res){
  const reqBody = req.body;
  if(reqBody.title.length === 0 || reqBody.sku.length === 0 || reqBody.category.length === 0 || reqBody.description.length === 0 || reqBody.price.length === 0 || reqBody.image.length === 0){
    req.flash("message", "*all fields are required!");
    return res.redirect("/admin/edit-product");
  }
  try{
    const updatedReqBody = {...reqBody, price: Number(reqBody.price)};
    const result = await Product.findOneAndUpdate({_id: new mongoose.Types.ObjectId(updatedReqBody._id)}, {$set: {title: updatedReqBody.title, sku: updatedReqBody.sku, category: updatedReqBody.category, description: updatedReqBody.description, price: updatedReqBody.price, image: updatedReqBody.image}});

    console.log(`Product has been updated with Id ${result.insertedId}`);
    req.flash("message", "*the product has been updated successfully!");
    res.redirect(`/admin/edit-product?Id=${encodeURIComponent(updatedReqBody._id)}`);
  }catch(err){
    console.error(err.message);
    req.flash("message", "*unable to update the product!");
    res.redirect("/products");
  }
}

async function handleDeleteProduct(req, res){
  const {_id} = req.body;
  if(sku.length === 0){
    req.flash("message", "*product id is required!");
    return res.redirect("/products");
  }
  try{
    const result = await Product.findOneAndDelete({_id: new mongoose.Types.ObjectId(_id)});

    console.log(`Product has been deleted with Id ${result.deletedId}`);
    req.flash("message", "*product has been deleted!");
    res.redirect("/products");
  }catch(err){
    console.error(err.message);
    req.flash("message", "*unable to delete the product!");
    res.redirect("/products");
  }
}

export {
  loadAdminSignupPage,
  handleAdminSignup,
  loadAdminLoginPage,
  handleAdminLogin,
  loadAdminDashboardPage,
  loadAddProductPage,
  handleAddProduct,
  loadEditProductPage,
  handleEditProduct,
  handleDeleteProduct,
};