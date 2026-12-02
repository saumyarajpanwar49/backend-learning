const express = require("express");
const app = express();
const userModel = require("./models/user");//Import model
const postModel = require("./models/post");

app.get("/" , function(req , res){
    res.send("hey");
})
app.get("/create" , async function(req , res){
    let user = await userModel.create({
        username : "harsh",
        age : 25,
        email : "harsh@gmail.com"
    });
    res.send(user);
})

app.get("/post/create", async function (req, res) {

    // 1. Create a new post in the Post collection
    let post = await postModel.create({
        postdata: "hello sab kese ho",

        // Store the user's ObjectId in the post
        user: "6b05b0b7a758bd531c11d573",
    });

    // 2. Find the user whose _id matches this ObjectId
    let user = await userModel.findOne({
        _id: "6b05b0b7a758bd531c11d573"
    });

    // 3. Push the newly created post's ObjectId
    // into the user's posts array
    user.posts.push(post._id);

    // 4. Save the updated user document
    await user.save();

    // 5. Send both post and user data as response
    res.send({ post, user });
});


app.listen(3000);