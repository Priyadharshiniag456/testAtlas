const express = require('express')
const mongoose = require('mongoose')
require('dotenv').config();

let app = express()

const mongoose = require('mongoose');
let userSchema = mongoose.Schema({
    name:{
        type:String,
        required:[true,"Name Is Required"],
        minlength:[3,"Give a Valid Name"]
    },
    age:{
        type:Number,
        required:[true,"Age Is Required"],
        min:[16,"Age Should Be Atleast 16"],
    },
    email:{
        type:String,
        required:[true,"Email is Mandatory"],
        unique:[true, "Email is Already Registered"]
    },
    password:{
        type:String,
        required:[true,"Password is Mandatory"],
        min:[8,"Password Must Contain Atleast 8 Characters"]
    },
    height:{
        type:Number,
        required:[true,"Please Give Your Height in Cm"],
    
    },
    weight:{
        type:Number,
        required:[true,"Weight Field is mandatory"]
    },
    role:{//also add in project
        type:String,
        required:[true,"Role Field is mandatory"],
        enum:["user","admin"]

    }

},{timestamps:true})

let userModel = mongoose.model("users",userSchema);

app.post("/register",(req,res)=>{
    let body = req.body;
    userModel.create(body)
    .then(()=>res.send("User Registered"))
    .catch((err)=>console,log(err))
})
app.get("/users",(req,res)=>{
    userModel.find()
    .then((data)=>console.log(data))
    .catch((err)=>console.log(err))
})


mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("Connected to Database"))
.catch((err) => console.log(err));




app.listen(process.env.port||3000,()=>{
console.log("Server is Running on port 3000")
})