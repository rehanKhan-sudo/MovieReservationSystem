const flash = require("connect-flash");
module.exports.isLoggedIn = (req,res,next)=>{
  console.log(req.user);
  if(!req.isAuthenticated()){
    req.session.redirectUrl = req.originalUrl;
    req.flash("success","YOU MUST BE LOGGED-IN");
    return res.redirect("/SignUp/SignIn");
  }
  next();
};  
module.exports.saveRedirectUrl=(req,res,next)=>{
  if(req.session.redirectUrl){
    res.locals.redirectUrl = req.session.redirectUrl;
  }
  next();  
};