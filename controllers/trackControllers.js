const trackModel = require('../models/trackSchema');


const mytrack =  async (req, res) => {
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
}
const mytrackDate = async(req,res)=>{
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
}

const addfoodTrack = async(req,res)=>{
   let userData = req.body;
   try{
    let data = await trackModel.create(userData);
    res.status(201).send({"message":"Food Item Added To Your Track"})
   }
   catch(err){
     res.status(500).send({"message":"Server Failed To Load"})
    

   }
}

module.exports = {addfoodTrack,mytrack,mytrackDate}