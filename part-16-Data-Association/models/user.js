const mongoose = require('mongoose');
mongoose.connect("mongodb://127.0.0.1:27017/testingthedatabase");
const userSchema = mongoose.Schema({
    username : {
        type : String,//username : String -- asa bhi kar sakte hai
    },
    email : String,
    age : Number,
    posts : [{ // post ak array of Id hai
        type : mongoose.Schema.Types.ObjectId,  // iska type ID hai
        ref : 'post'   //vo id kis model se belong karti hai vo likhna padega
    }]
})

module.exports = mongoose.model("user" , userSchema);
