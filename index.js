require('dotenv').config();
const express = require("express");
const app = express();
const port = process.env.PORT || 3000;
const path = require("path");
const methodOverride = require("method-override");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const {isLoggedIn, saveRedirectUrl} = require("./middleware.js");



app.use(express.json());
app.use(methodOverride("_method"));
app.use(express.urlencoded({extended:true}));
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.static(path.join(__dirname,"public")));



//database connection
const mongoose = require('mongoose');
const User = require("./models/User.js");
const Movie = require("./models/Movie.js");
const ShowTime = require("./models/ShowTime.js");
const Advertisement = require("./models/Advertisement.js");
const Message = require("./models/Message.js");

const url = process.env.ATLAS_URL;

main()
.then(()=>{
  console.log("connection successful");
})
.catch(err => console.log(err));


async function main() {
  await mongoose.connect(url);
};

const store = MongoStore.create({
  mongoUrl:url,
  crypto:{
    secret:process.env.SECRET,
  },
  touchAfter:24*3600,
});

store.on("error",()=>{
  console.log("ERROR IN MONGO SESSION STORE",err)
})

//session
const sessionOptions={
  store,
  secret: process.env.SECRET,
  resave: false,
  saveUninitialized: true,
  cookie:{
    expires:Date.now()+7*24*60*60*1000,
    maxAge:7*24*60*60*1000,
    httpOnly:true
  }
};
app.use(session(sessionOptions));


//passport
app.use(passport.initialize());
app.use(passport.session());
app.use(flash());
app.use((req,res,next)=>{
  res.locals.success=req.flash("success");
  res.locals.error=req.flash("error");
  res.locals.currUser=req.user;
  next();
})
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());




// Error Handling
function asyncWrap(fn){
  return function(req,res,next){
    fn(req,res,next).catch((err)=>next(err));
  }
}

//HOME PAGE
app.get("/",async(req,res)=>{
  res.render("Home.ejs");
})

//About
app.get("/About",async(req,res)=>{
  res.render("About.ejs");
})

//Profile
app.get("/Profile",async(req,res)=>{
  res.render("Profile.ejs");
})

//Events
app.get("/Events",async(req,res)=>{
  res.render("Event.ejs");
})


//Movies
app.get("/Movies",async(req,res)=>{
  let movies = await Movie.find();
  res.render("Movies.ejs",{movies});
})


//Book Movie
app.get("/Movies/:id",isLoggedIn,async(req,res)=>{
  let {id} = req.params;
  let movie = await Movie.findById(id);
  res.render("ShowTime.ejs",{movie});
})

app.post("/Movies/:id",(req,res)=>{
  let {id}= req.params;
  let currUser = req.user;
  let i = currUser._id;
  let {totalPriceInput,selectedSeats,theater,showtime,showdate}=req.body;
  let newShowTime = new ShowTime({
    showtime:showtime,
    showdate:showdate,
    theater:theater,
    selectedSeats:selectedSeats,
    totalPriceInput:totalPriceInput,
    movie:id,
    user:i
  });
  
  newShowTime.save().then((res)=>{
    console.log(res);
  }).catch((err)=>{
    console.log(err);
  });
  res.redirect("/Tickets");
})


//Cinema
app.get("/Cinemas",async(req,res)=>{
  res.render("Cinemas.ejs");
})

//Tickets
app.get("/Tickets",isLoggedIn,async(req,res)=>{
  let tickets = await ShowTime.find().populate('user').populate("movie");
  res.render("Tickets.ejs",{tickets});
})

//Contact Us
app.get("/Contact",async(req,res)=>{
  let messages = await Message.find();
  res.render("Contact.ejs",{messages});
})
app.post("/Contact",async(req,res)=>{
  let currUser = req.user;
  let {subject,message}=req.body;
  let newMessage = new Message({
    subject:subject,
    message:message,
  });
  newMessage.name=currUser.username;
  newMessage.email=currUser.email;

  newMessage.save().then((res)=>{
    console.log(res);
  }).catch((err)=>{
    console.log(err);
  });
  res.redirect("/contact");
})
app.get("/Trailers",async(req,res)=>{
  res.render("Trailers.ejs");
})

//Advertisement
app.get("/Advertisement",async(req,res)=>{
  let Advertisements = await Advertisement.find();
  res.render("Advertisement.ejs",{Advertisements});
})
app.post("/Advertisement",async(req,res)=>{
  let currUser = req.user;
  let {message}=req.body;
  let newAdvertisement = new Advertisement({
    message:message,
  });
  newAdvertisement.name=currUser.username;
  newAdvertisement.email=currUser.email;

  newAdvertisement.save().then((res)=>{
    console.log(res);
  }).catch((err)=>{
    console.log(err);
  });
  res.redirect("/Advertisement");
})



// //passport signup
app.get("/SignUp",async(req,res)=>{
  res.render("SignUp.ejs");
})
app.post("/SignUp",async(req,res)=>{
  try{
  let {username,email,password} = req.body;
  const newUser = new User({email,username});
  const registeredUser = await User.register(newUser,password);
  console.log(registeredUser);
  req.login(registeredUser,(err)=>{
    if(err){
      return next(err);
    }
    req.flash("success",`welcome ${username}`);
    res.redirect("/");
  });
  }catch(e){
  req.flash("success","ERROR");
  res.redirect("/posts");
  }
})
//passport login
app.get("/SignUp/SignIn",(req,res)=>{
  res.render("SignIn.ejs");
})
app.post("/SignUp/SignIn",saveRedirectUrl,passport.authenticate("local",{
  failureRedirect:"/SignUp/SignIn",
  failureFlash:true,
}
),async(req,res)=>{
  req.flash("success","SUCCESSFULLY LOGGED-IN");
  let redirectUrl = res.locals.redirectUrl || "/";
  //res.redirect(redirectUrl);
  res.redirect("/");
})
//passport logout
app.get("/LogOut",(req,res,next)=>{
  req.logOut((err)=>{
    if(err){
      return next(err);
    }
    req.flash("success","YOU ARE LOGGED-OUT");
    res.redirect("/");
  });
});






app.listen(port, () => {
  console.log(`listening to port : ${port}`);
});