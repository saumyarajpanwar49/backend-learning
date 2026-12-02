const mongoose = require("mongoose");

// Post ke liye schema define kar rahe hain
const postSchema = mongoose.Schema({

    // Post kis user ne create ki hai, uski ID store hogi
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user" // User model ke saath relationship
    },

    // Post create hone ki date store hogi
    date: {
        type: Date,
        default: Date.now // Default current date aur time
    },

    // Post ka actual content store hoga
    content: String,

    // Jin users ne post like ki hai, unki IDs array mein store hongi
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "user" // Har like ek user ko refer karega
    }]
});

// Post model create karke export kar rahe hain
module.exports = mongoose.model("post", postSchema);