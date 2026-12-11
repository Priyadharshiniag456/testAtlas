const mongoose = require('mongoose');
    let trackSchema = mongoose.Schema({

userId:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"users",
    required:[true,"User ID is Mandatory"]
},
foodId:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"foods",
    required:[true,"Please mention food you've eaten"]
},
date:{
    type:String,
    default: new Date().toLocaleDateString()
},
quantity:{
    type:Number,
    required:[true,"Quantity should mention to validate"]
}
},{timestamps:true})

let trackModel = mongoose.model("tracks",trackSchema);

module.exports = trackModel;