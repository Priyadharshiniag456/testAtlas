const foodModel = require('../models/foodSchema');

const Foods = async (req,res)=>{
   try{
    let data = await foodModel.find()
    res.send(data)
   }
   catch(err){
    console.log(err)

   }
}

const Search = async(req,res)=>{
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
}

   let AddNewFood = async(req,res)=>{
   let userData = req.body;
   try{
    let data = await foodModel.create(userData);
    res.status(201).send({"message":"Food Item Added Successfully", "food": data})
   }
   catch(err){
     if(err.name === "ValidationError"){
       return res.status(400).send({"message": err.message})
     }
     res.status(500).send({"message":"Server Failed To Load"})
   }
}

module.exports = {Foods,AddNewFood,Search}
