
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
app.set("view engine", "ejs");

// Form aur JSON data ko read karne ke liye
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cookies ko read karne ke liye
app.use(cookieParser());

// Home page route
app.get('/', (req, res) => {
    res.render("index");
});

// Login page render
app.get('/login', (req, res) => {
    res.render("login");
});

// Profile route
app.get('/profile', isLoggedIn, async (req, res) => {
    let user = await userModel.findOne({ email: req.user.email }).populate('posts');

    if (!user) return res.status(404).send("User not found");

    res.render("profile", { user });
});

// Like route
app.get('/like/:id', isLoggedIn, async (req, res) => {

    // Post ko ID se find kar rahe hain
    let post = await postModel.findById(req.params.id).populate('user');

    // Agar post nahi mili
    if (!post) {
        return res.status(404).send("Post not found");
    }

    // Check kar rahe hain ki user ne pehle like kiya hai ya nahi
    if (post.likes.indexOf(req.user.userid) === -1) {
        post.likes.push(req.user.userid);
    }
    else {
        post.likes.splice(post.likes.indexOf(req.user.userid), 1);
    }

    // Updated post database mein save
    await post.save();

    res.redirect("/profile");
});

//
app.get('/edit/:id', isLoggedIn, async (req, res) => {

    // Post ko ID se find kar rahe hain
    let post = await postModel.findById(req.params.id).populate('user');
    res.render("edit" , {post});
});
app.post('/update/:id', isLoggedIn, async (req, res) => {

    // Post ko ID se find kar rahe hain
    let post = await postModel.findOneAndUpdate(req.params.id , {content: req.body.content});
    res.redirect("/profile");
});

// Post create route
app.post('/post', isLoggedIn, async (req, res) => {

    let user = await userModel.findOne({ email: req.user.email });

    if (!user) return res.status(404).send("User not found");

    let { content } = req.body;

    let post = await postModel.create({
        user: user._id,
        content: content
    });

    user.posts.push(post._id);

    await user.save();

    res.redirect("/profile");
});

// Registration route
app.post('/register', async (req, res) => {

    let { email, password, username, name, age } = req.body;

    let user = await userModel.findOne({ email });

    if (user) return res.status(500).send("User already registered");

    bcrypt.genSalt(10, (err, salt) => {

        if (err) return res.status(500).send("Salt generation failed");

        bcrypt.hash(password, salt, async (err, hash) => {

            if (err) return res.status(500).send("Password hashing failed");

            let user = await userModel.create({
                username,
                email,
                age,
                name,
                password: hash
            });

            let token = jwt.sign(
                { email: email, userid: user._id },
                "shhhh"
            );

            res.cookie("token", token);

            res.send("registered");
        });
    });
});

// Login route
app.post('/login', async (req, res) => {

    let { email, password } = req.body;

    let user = await userModel.findOne({ email });

    if (!user) return res.status(500).send("Something Went Wrong");

    bcrypt.compare(password, user.password, function (err, result) {

        if (err) return res.status(500).send("Login failed");

        if (result) {

            let token = jwt.sign(
                { email: email, userid: user._id },
                "shhhh"
            );

            res.cookie("token", token);

            res.status(200).redirect("/profile");
        }
        else {
            res.redirect("/login");
        }
    });
});

// Logout route
app.get("/logout", function (req, res) {

    res.clearCookie("token");

    res.redirect("/login");
});

// Authentication middleware
function isLoggedIn(req, res, next) {

    if (!req.cookies.token) {
        return res.redirect("/login");
    }

    else {

        let data = jwt.verify(req.cookies.token, "shhhh");

        req.user = data;

        next();
    }
}

// Server ko port 3000 par start kar rahe hain
app.listen(3000);
