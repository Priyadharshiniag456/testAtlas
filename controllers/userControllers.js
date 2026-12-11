const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userSchema')


const Register = (req,res)=>{
   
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
   
}

const Login = async(req,res)=>{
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
}



module.exports = {Login,Register};