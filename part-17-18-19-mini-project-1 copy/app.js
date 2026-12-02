const express = require("express");
const app = express();

// Models ko import kar rahe hain
const userModel = require("./models/user");
const postModel = require("./models/post");

// Required packages import
const cookieParser = require("cookie-parser");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// EJS ko view engine set kar rahe hain
app.set("view engine" , "ejs");

// Form aur JSON data ko read karne ke liye
app.use(express.json());
app.use(express.urlencoded({extended: true}));

// Cookies ko read karne ke liye
app.use(cookieParser());

// Home page route
app.get('/' , (req,res)=>{
    res.render("index");
});

// Login page render
app.get('/login' , (req,res)=>{
    res.render("login");
});

// Profile route: isLoggedIn pehle check karega ki user logged in hai ya nahi
app.get('/profile',isLoggedIn , async(req,res)=>{
    let user = await userModel.findOne({email:req.user.email});
    console.log(user);
    res.render("profile",{user});
});

// Registration route
app.post('/register' , async(req,res)=>{

    // Form se user ki details destructure kar rahe hain
    let {email , password , username , name , age} = req.body;

    // Check kar rahe hain ki email pehle se database mein exist karti hai ya nahi
    let user = await userModel.findOne({email});

    // Agar user already exist karta hai toh registration rok do
    if(user) return res.status(500).send("User already registered");

    // Password ko hash karne ke liye salt generate kar rahe hain
    bcrypt.genSalt(10 , (err , salt) => {

        // Password ko salt ki help se hash kar rahe hain
        bcrypt.hash(password , salt , async(err , hash) => {

            // Hashed password ke saath user ko database mein create kar rahe hain
            let user = await userModel.create({
                username,
                email,
                age,
                name,
                password: hash
            });

            // JWT token generate kar rahe hain jisme email aur user ID store hai
            let token = jwt.sign({email:email , userid:user._id} , "shhhh");

            // Token ko browser ki cookie mein store kar rahe hain
            res.cookie("token" , token);

            // Registration successful response
            res.send("registered");
        })
    })
});

// Login route
app.post('/login' , async(req,res)=>{

    // Login form se email aur password le rahe hain
    let {email , password} = req.body;

    // Database mein email se user search kar rahe hain
    let user = await userModel.findOne({email});

    // Agar user nahi mila toh login reject
    if(!user) return res.status(500).send("Something Went Wrong");

    // Entered password ko database ke hashed password se compare kar rahe hain
    bcrypt.compare(password , user.password , function(err , result){

        // Agar password match ho gaya
        if(result){

            // JWT token generate kar rahe hain
            let token = jwt.sign({email:email , userid:user._id} , "shhhh");

            // Token ko browser cookie mein save kar rahe hain
            res.cookie("token" , token);

            // Login successful response
            res.status(200).redirect("/profile");
        }

        // Password match nahi hua toh login page par redirect
        else res.redirect("/login");
    })
});

// Logout route
app.get("/logout", function(req, res) {

   // Browser se token cookie clear kar rahe hain
   res.clearCookie("token");

   // User ko login page par redirect kar rahe hain
   res.redirect("/login");
});

// Authentication middleware
function isLoggedIn(req,res,next){

    // Check kar rahe hain ki browser mein token cookie available hai ya nahi
    if(!req.cookies.token){
        return res.redirect("/login");
    }

    else {

        // JWT token verify kar rahe hain aur uska payload nikal rahe hain
        let data = jwt.verify(req.cookies.token , "shhhh");

        // Verified user data ko request object mein store kar rahe hain
        req.user = data;

        // Token valid hone par next route execute kar rahe hain
        next();
    }
}

// Server ko port 3000 par start kar rahe hain
app.listen(3000);