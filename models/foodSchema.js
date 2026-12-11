const mongoose = require('mongoose');
let foodSchema = mongoose.Schema({
    name: {
        type:String,
        required:[true,"Name is Required"],
        minlength:[3,"Atleast 3 char needed in name"]
    },

category:{
    type:String,
        required:[true," categoryis Required"],
        enum:["Fruits","Indian Dishes","Grains"]

} ,
image: {
    type:String,
        required:[true," Image is Required"],
},
servingSize:{
    type:Number,
        required:[true," serving size is Required"],
        default:"100"

},
servingUnit:{
    type:String,
        required:[true," Serving Unit is Required"],
        default:"g"
    }, 
calories:{
      type:Number,
        required:[true," Calories is Required"],
        default:"100"

},
protein:{
     type:Number,
        required:[true," protein is Required"],
        default:"100"
} ,
carbs:{
     type:Number,
        required:[true," carbs is Required"],
        default:"100"
} ,
fats: {
     type:Number,
        required:[true,"fats is Required"],
        default:"100"
} ,
fiber: {
     type:Number,
        required:[true," fiber is Required"],
        default:"100"
} ,
sugar: {
     type:Number,
        required:[true," sugar is Required"],
        default:"100"
} ,
saturatedFat:{
     type:Number,
        required:[true," saturated fat is Required"],
        default:"100"
} ,
cholesterol:{
     type:Number,
        required:[true," cholestrol is Required"],
        default:"100"
} ,
sodium:{
     type:Number,
        required:[true," sodium is Required"],
        default:"100"
} ,
potassium: {
     type:Number,
        required:[true," potassium is Required"],
        default:"100"
} ,
vitaminC: {
     type:Number,
        required:[true," categoryis Required"],
        default:"100"
} ,
calcium:{
     type:Number,
        required:[true," calcium is Required"],
        default:"100"
} ,
iron: {
     type:Number,
        required:[true," iron is Required"],
        default:"100"
} ,
foodType: {
     type:String,
        required:[true," categoryis Required"],
        enum:["Vegetarian","Non-Vegetarian"]
        
} 
},{timestamps:true})


let foodModel = mongoose.model("foods",foodSchema);

module.exports = foodModel;