const mongoose = require("mongoose");

// MongoDB database se connection establish kar rahe hain
mongoose.connect('mongodb://127.0.0.1:27017/miniproject');

// User ke liye schema define kar rahe hain
const userSchema = mongoose.Schema({

    // User ka username store hoga
    username: String,

    // User ka full name store hoga
    name: String,

    // User ki age store hogi
    age: String,

    // User ki email store hogi
    email: String,

    // User ka hashed password store hoga
    password: String,

    // User ne jo posts create ki hain, unki IDs array mein store hongi
    post: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "post" // Post model ke saath relationship
    }]
});

// User model create karke export kar rahe hain
module.exports = mongoose.model("user", userSchema);