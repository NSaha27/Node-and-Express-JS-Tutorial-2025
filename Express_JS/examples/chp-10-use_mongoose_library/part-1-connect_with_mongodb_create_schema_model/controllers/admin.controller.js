async function loadHomePage(req, res){
  const fileName = "home.ejs";
  try{
    const message = req.flash("message");
    return res.render(fileName, {pageURL: "/", message: message});
  }catch(err){
    console.error(err.message);
    res.redirect("/404");
  }
}

async function load404Page(req, res){
  const fileName = "404.ejs";
  try{
    const message = req.flash("message");
    return res.render(fileName, {pageURL: "/404", message: message});
  }catch(err){
    throw err;
  }
}

export { load404Page, loadHomePage };
