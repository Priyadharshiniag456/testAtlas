<<<<<<< HEAD
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const helmet = require('helmet');
const cors = require('cors');
const limiter = require("express-rate-limit")
const userModel = require('./models/userSchema')
const foodModel = require('./models/foodSchema')
const trackModel = require('./models/trackSchema')
require('dotenv').config();   //config is responsile to configuring all the data in env environmental file

//Creating A Server
const app = express();
app.use(express.json())   //instead of chunk by chunk this step is enough

app.use(helmet())
app.use(cors())

const rateLimit = limiter.rateLimit({
    windowMs:5*60*1000,
    limit:5,
    message:"please try after 5 minutes!"
})

app.use("/login",rateLimit)
app.use("/register",rateLimit)
// app.use(middleware)

//////////MIDDLEWARE is used to secure the endpoints//////////
function middleware(req,res,next){

let auth = req.headers.authorization;
if(!auth){
    res.status(401).send({"message":"Unauthorized User"})
}
else{
    let token = auth.split(" ")[1];
   if(!token){
   res.status(401).send({"message":"Unauthorized User"})

   }
   else{
    jwt.verify(token,process.env.secret_Key,(err,success)=>{
        if(success){
            req.user = success;
            console.log(success)
            next()
        }
        else{
           res.status(401).send({"message":"Invalid Token"})
        }
    })
   }

}

}
//// Auth Middleware
function AuthMiddleware(req,res,next){
    if(req.user.role != "admin"){
        res.status(401).send("Only Admins Are Authorized")
}
else{
    next()
}
}

/////// Register Endpoint

app.post('/register',(req,res)=>{
   
    let userCred = req.body;
    try{
        bcrypt.hash(userCred.password,10,async(err,hashp)=>{
           if(hashp){
            userCred.password = hashp;
            let user = await userModel.create(userCred)
            res.status(201).send({"message":"Your Info Registered Successfully"})

           }
        })
       // res.send(userCred.password)
    // let data = await userModel.create(userCred)
    // res.status(201).send({"message":"Your Information Registered Successfully"})
    }
    catch(err){
        console.log(err)
    }
   
})  //Always go for endpoint

///////////post is responsible to get the data from the client////////////
app.post("/login",async(req,res)=>{
    //apply try and catch then check the email if its correct valid user if not user not found then password if correct valid user if not incorrec password  then everthing is successful then we should create token 
    let userCred = req.body;
    try{
        let data = await userModel.findOne({email:userCred.email})
        if(!data){
            res.send({"message":"User Not Found"})
        }
        else{
           bcrypt.compare(userCred.password,data.password,(err,success)=>{//first user password then the db password
            if(success){
                jwt.sign({id:data._id,role:data.role,email:data.email},process.env.secret_Key,(err,token)=>{//payload
                    if(token){
                        res.send({"message":"User Login Success","Token":token})
                    }
                    else{
                        res.send({"message":"Token Not Generated"})
                    } }) }
            else{
                res.send({"message":"Incorrect Password"})
            } } ) } }
    catch(err){
        console.log(err)
    }
})

///////////////Food endpoint//////////////
app.get('/foods',middleware,async (req,res)=>{
   try{
    let data = await foodModel.find()
    res.send(data)
   }
   catch(err){
    console.log(err)

   }
})

/// Seraching a Specific Food Item

app.get("/foods/:name",middleware,async(req,res)=>{
   let userFood = req.params.name
   try{ ////////////////////////Promise Related Problems Occurs Here    or resolve in the try only     ////options are used to ignore case sensitivity
    let data = await foodModel.find({name:{$regex:userFood,$options:'i'}})    ////////////////this regex will give matching all data
    if(data.length === 0) {
    res.status(404).send({message:"Food Item Not Found"});
}   
    else{
        res.status(200).send(data)
    }
   }
   catch(err){
    //////Only contain Server Related////////
    ///// 500 is
    res.status(500).send({"message":"Server Failed To Load"})
    console.log(err)

   }
})
///// Adding Food Data into track   or user adding the food track
app.post('/addfoodTrack',async(req,res)=>{
   let userData = req.body;
   try{
    let data = await trackModel.create(userData);
    res.status(201).send({"message":"Food Item Added To Your Track"})
   }
   catch(err){
     res.status(500).send({"message":"Server Failed To Load"})
    

   }
})

app.get("/mytrack/:id",middleware, async (req, res) => {
    try {
        let id = req.params.id;

        console.log("Received ID:", id);

        let data = await trackModel.find({ userId: id });

        return res.status(200).json(data);
    }
    catch (err) {
        console.log("Actual Error:", err);
        return res.status(500).json({ message: "Server Failed" });
    }
});

////////Getting track data on a specific date//////////
app.get("/mytrack/:id/:date",middleware,async(req,res)=>{
   let id = req.params.id;
   let userDate = new Date(req.params.date);
   let stringDate = userDate.getDate()+"/"+(userDate.getMonth()+1)+"/"+userDate.getFullYear()
   

  try{
    let data = await trackModel.find({userId:id,date:stringDate}).populate('userId').populate('foodId')
    res.send(data)
  }
  catch(err){
    res.status(500).send({"message":"Server Failed to load"})
    console.log(err)

  }
})

//User Endpoint
app.get("/users",middleware,AuthMiddleware,async(req,res)=>{
   try{
    let data = await userModel.find()
    res.status(500).send(data)
   }
   catch(err){
    res.status(500).send({"message":"Server Failed to load"})
    console.log(err)
   }
})

//Add Food Endpoint
app.post("/addfood",middleware,AuthMiddleware,async(req,res)=>{
    try{
        let data = req.body;
        let newfood = await foodModel.create(data)
        res.status(201).send("Your Food Is Added")
    }
    catch(err){
        console.log(err)
    }
})



// //////////Connecting to database/////////////////
=======
const express = require('express')
const mongoose = require('mongoose')
require('dotenv').config();

let app = express()
app.use(express.json())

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
    }

},{timestamps:true})

let userModel = mongoose.model("users",userSchema);

app.post("/register",(req,res)=>{
    let body = req.body;
    userModel.create(body)
    .then(()=>res.send("User Registered"))
    .catch((err)=>console.log(err))
})
app.get("/users",(req,res)=>{
    userModel.find()
    .then((data)=>res.send(data))
    .catch((err)=>console.log(err))
})


>>>>>>> 558cbdebd3822dab92306981a3a40dffaeaaf87d
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("Connected to Database"))
.catch((err) => console.log(err));

<<<<<<< HEAD
app.listen(process.env.port, () => {
    console.log("Server is running");
});
=======



app.listen(process.env.port||3000,()=>{
console.log("Server is Running on port 3000")
})
>>>>>>> 558cbdebd3822dab92306981a3a40dffaeaaf87d
