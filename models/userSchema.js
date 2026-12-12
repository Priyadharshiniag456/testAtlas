
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: [true, "Name Is Required"],
        minlength: [3, "Give a Valid Name"]
    },

    age: {
        type: Number,
        required: [true, "Age Is Required"],
        min: [16, "Age Should Be Atleast 16"]
    },

    email: {
        type: String,
        required: [true, "Email is Mandatory"],
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: [true, "Password is Mandatory"],
        minlength: [8, "Password Must Contain Atleast 8 Characters"]
    },

    height: {
        type: Number,
        required: [true, "Please Give Your Height in Cm"]
    },

    weight: {
        type: Number,
        required: [true, "Weight Field is mandatory"]
    },

    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    }

}, { timestamps: true });

const userModel = mongoose.model("users", userSchema);

module.exports = userModel;
