import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import Product from "../models/product.model.js";
import User from "../models/user.model.js";

async function loadUserSignupPage(req, res) {
  const userId = res.locals?.userId || null;
  if (userId) {
    return res.redirect("/user/dashboard");
  }
  const fileName = "signup.ejs";
  try {
    const message = req.flash("message") || "";
    res.render(fileName, { pageURL: "/user/signup", message: message });
  } catch (err) {
    console.error(
      "*unable to load the user signup page, error: " + err.message,
    );
    res.redirect("/404");
  }
}

async function handleUserSignup(req, res) {
  const reqBody = req.body;
  if (
    reqBody.name.length === 0 ||
    reqBody.gender.length === 0 ||
    reqBody.address.length === 0 ||
    reqBody.phone.length === 0 ||
    reqBody.email.length === 0 ||
    reqBody.password.length === 0 ||
    reqBody["confirm-password"].length === 0
  ) {
    req.flash("message", "*all fields are required!");
    return res.redirect("/user/signup");
  }
  if (reqBody.password !== reqBody["confirm-password"]) {
    req.flash("message", "*password and confirm password must be same");
    return res.redirect("/user/signup");
  }
  try {
    const userFound = await User.find({
      phone: reqBody.phone,
      email: reqBody.email,
    });
    if (userFound) {
      req.flash("message", "*user already registered!");
      return res.redirect("/user/signup");
    }
    const saltRound = 10;
    const encryptedPassword = await bcrypt.hash(reqBody.password, saltRound);
    const result = await User.insertOne({
      name: reqBody.name,
      gender: reqBody.gender,
      address: reqBody.address,
      phone: reqBody.phone,
      email: reqBody.email,
      password: encryptedPassword,
      role: "general user",
      cart: {},
      orders: {}
    });
    req.flash(
      "message",
      `*registration successful! your user Id is "${result.insertedId}"`,
    );
    res.redirect("/user/login");
  } catch (err) {
    console.error(err.message);
    req.flash("message", "*unable to register the user!");
    res.redirect("/user/signup");
  }
}

async function loadUserLoginPage(req, res) {
  const userId = res.locals?.userId || null;
  if (userId) {
    res.redirect("/user/dashboard");
  }
  const fileName = "login.ejs";
  try {
    const message = req.flash("message") || "";
    res.render(fileName, { pageURL: "/user/login", message: message });
  } catch (err) {
    console.error("*unable to load the user login page, error: " + err.message);
    res.redirect("/404");
  }
}

async function handleUserLogin(req, res) {
  const reqBody = req.body;
  if (reqBody.userId.length === 0 || reqBody.password.length === 0) {
    req.flash("message", "*all fields are required!");
    return res.redirect("/user/login");
  }
  if (!mongoose.Types.ObjectId.isValid(reqBody.userId)) {
    req.flash("message", "*invalid user Id!");
    return res.redirect("/user/login");
  }
  try {
    const user = await User.find({
      _id: new mongoose.Types.ObjectId(reqBody.userId),
    });
    if (!user) {
      req.flash("message", "*no such user found!");
      return res.redirect("/user/login");
    }
    const isPswMatched = await bcrypt.compare(reqBody.password, user.password);
    if (!isPswMatched) {
      req.flash("message", "*invalid Id or Password!");
      return res.redirect("/user/login");
    }
    const token = jwt.sign({ userId: reqBody.userId }, env.JWT_SECRET_KEY, {
      algorithm: "HS256",
    });
    req.session.token = token;
    req.flash("message", `*login successful, welcome back "${user.name}"`);
    res.redirect("/user/dashboard");
  } catch (err) {
    console.error(err.message);
    req.flash("message", "*login failed!");
    res.redirect("/user/login");
  }
}

async function loadUserDashboardPage(req, res) {
  const userId = res.locals?.userId || null;
  if (!userId) {
    req.flash("message", "Please log in at first!");
    return res.redirect("/user/login");
  }
  const fileName = "dashboard.ejs";
  try {
    const message = req.flash("message") || "";
    res.render(fileName, { pageURL: "/user/dashboard", message: message });
  } catch (err) {
    console.error(
      "*unable to load the user dahsboard page, error: " + err.message,
    );
    res.redirect("/404");
  }
}

async function handleAddToCart(req, res) {
  const userId = res.locals?.userId || null;
  if (!userId) {
    req.flash("message", "*please log in at first!");
    return res.redirect("/user/login");
  }
  const reqBody = req.body;
  if (!mongoose.Types.ObjectId.isValid(reqBody.prodId)) {
    req.flash("message", "*invalid product Id!");
    return res.redirect("/products");
  }
  try {
    const userCart = await User.findOne(
      { _id: new mongoose.Types.ObjectId(userId) },
      { cart: 1 },
    );
    const updatedUserCart = { ...userCart };
    if (!Object.keys(updatedUserCart).includes(reqBody.prodId)) {
      updatedUserCart[reqBody.prodId] = 1;
    } else {
      req.flash("message", "*product already added to your cart!");
      return res.redirect("/products");
    }
    await User.findOneAndUpdate(
      { _id: new mongoose.Types.ObjectId(userId) },
      { $set: { cart: updatedUserCart } },
    );
    req.flash("message", "Success! the product has been added to your cart");
    res.redirect("/products");
  } catch (err) {
    console.error(err.message);
    req.flash(
      "message",
      "*something went wrong, unable to add the product to your cart!",
    );
    res.redirect("/products");
  }
}

async function loadUserCartPage(req, res) {
  const userId = res.locals?.userId || null;
  if (!userId) {
    req.flash("message", "*please log in at first!");
    return res.redirect("/user/login");
  }
  let userCart;
  try {
    userCart =
      (await User.findOne(
        { _id: new mongoose.Types.ObjectId(userId) },
        { cart: 1 },
      ));
  } catch (err) {
    console.error(err.message);
    req.flash("message", "*unable to fetch your cart information!");
    return res.redirect(`/user/${encodeURIComponent(userId)}/dashboard`);
  }
  const cartItems = [];
  const rateOfDiscount = 10;
  const rateOfGST = 5;
  let totalCartCost = 0;
  const otherFees = 0;
  try{
    if(Object.keys(userCart).length === 0){
      throw new Error("*your cart is empty!");
    }
    for(let prodId of Object.keys(userCart)){
      const product = await Product.findOne({
        _id: new mongoose.Types.ObjectId(prodId),
      });
      const qty = userCart[prodId];
      totalCartCost += product.price * qty;
      product["qty"] = qty;
      cartItems.push(product);
    }
  }catch(err){
    console.error(err.message);
    req.flash("message", err.message);
    return res.redirect(
      `/user/${encodeURIComponent(userId)}/cart`,
    );
  }
  const fileName = "cart.ejs";
  try {
    const totCostPlusFees = totalCartCost + otherFees;
    const discount = (totCostPlusFees * rateOfDiscount) / 100;
    const gst = ((totCostPlusFees - discount) * rateOfGST) / 100;
    const message = req.flash("message") || "";
    res.render(fileName, {
      pageURL: `/user/${encodeURIComponent(userId)}/cart`,
      message: message,
      totalCartCost: totalCartCost,
      otherFees: otherFees,
      rateOfDiscount: rateOfDiscount,
      discountAmt: discount,
      rateOfGST: rateOfGST,
      gstAmt: gst,
      cart: cartItems,
    });
  } catch (err) {
    console.error("*unable to load the user cart page, error: " + err.message);
    res.redirect("/404");
  }
}

async function handleDecrementFromCart(req, res) {
  const userId = res.locals?.userId || null;
  if (!userId) {
    req.flash("message", "*please log in at first!");
    return res.redirect("/user/login");
  }
  const reqBody = req.body;
  if (!mongoose.Types.ObjectId.isValid(reqBody.prodId)) {
    req.flash("message", "*invalid product Id!");
    return res.redirect(`/user/${encodeURIComponent(userId)}/cart`);
  }
  try {
    const userCart = await User.findOne(
      { _id: new mongoose.Types.ObjectId(userId) },
      { cart: 1 },
    );
    const updatedUserCart = { ...userCart };
    if (updatedUserCart[reqBody.prodId] > 1) {
      updatedUserCart[reqBody.prodId] -= 1;
    } else {
      delete updatedUserCart[reqBody.prodId];
    }
    await User.findOneAndUpdate(
      { _id: new mongoose.Types.ObjectId(userId) },
      { $set: { cart: updatedUserCart } },
    );
    res.redirect(
      `/user/${encodeURIComponent(userId)}/cart`,
    );
  } catch (err) {
    console.error(err.message);
    req.flash(
      "message",
      "*something went wrong, unable to decrease the product quantity!",
    );
    res.redirect(
      `/user/${encodeURIComponent(userId)}/cart`,
    );
  }
}

async function handleIncrementToCart(req, res) {
  const userId = res.locals?.userId || null;
  if (!userId) {
    req.flash("message", "*please log in at first!");
    return res.redirect("/user/login");
  }
  const reqBody = req.body;
  if (!mongoose.Types.ObjectId.isValid(reqBody.prodId)) {
    req.flash("message", "*invalid product Id!");
    return res.redirect(
      `/user/${encodeURIComponent(userId)}/cart`,
    );
  }
  try {
    const userCart = await User.findOne(
      { _id: new mongoose.Types.ObjectId(userId) },
      { cart: 1 },
    );
    const updatedUserCart = { ...userCart };
    if (updatedUserCart[reqBody.prodId] < 4) {
      updatedUserCart[reqBody.prodId] += 1;
    } else {
      req.flash("message", "*maximum 4 of this item can be purchased!");
      return res.redirect(
        `/user/${encodeURIComponent(userId)}/cart`,
      );
    }
    await User.findOneAndUpdate(
      { _id: new mongoose.Types.ObjectId(userId) },
      { $set: { cart: updatedUserCart } },
    );
    res.redirect(
      `/user/${encodeURIComponent(userId)}/cart`,
    );
  } catch (err) {
    console.error(err.message);
    req.flash(
      "message",
      "*something went wrong, unable to increase the product quantity!",
    );
    res.redirect(
      `/user/${encodeURIComponent(userId)}/cart`,
    );
  }
}

async function handleDeleteProductFromCart(req, res) {
  const userId = res.locals?.userId || null;
  if (!userId) {
    req.flash("message", "*please log in at first!");
    return res.redirect("/user/login");
  }
  const reqBody = req.body;
  if (!mongoose.Types.ObjectId.isValid(reqBody.prodId)) {
    req.flash("message", "*invalid product Id!");
    return res.redirect(
      `/user/${encodeURIComponent(userId)}/cart`,
    );
  }
  try {
    const userCart = await User.findOne(
      { _id: new mongoose.Types.ObjectId(userId) },
      { cart: 1 },
    );
    const updatedUserCart = { ...userCart };
    if(!Object.keys(updatedUserCart).includes(reqBody.prodId)){
      return res.redirect(
        `/user/${encodeURIComponent(userId)}/cart`,
      );
    }
    delete updatedUserCart[reqBody.prodId];
    await User.findOneAndUpdate(
      { _id: new mongoose.Types.ObjectId(userId) },
      { $set: { cart: updatedUserCart } },
    );
    req.flash("message", "Success! the product has been deleted from your cart");
    res.redirect(
      `/user/${encodeURIComponent(userId)}/cart`,
    );
  } catch (err) {
    console.error(err.message);
    req.flash(
      "message",
      "*something went wrong, unable to delete the product from your cart!",
    );
    res.redirect(
      `/user/${encodeURIComponent(userId)}/cart`,
    );
  }
}

export {
  loadUserSignupPage,
  handleUserSignup,
  loadUserLoginPage,
  handleUserLogin,
  loadUserDashboardPage,
  loadUserCartPage,
  handleAddToCart,
  handleDecrementFromCart,
  handleIncrementToCart,
  handleDeleteProductFromCart,
};