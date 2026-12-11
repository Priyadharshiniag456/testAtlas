const express = require('express');
const router = express.Router()

const {Foods,AddNewFood,Search} = require('../controllers/foodControllers')

const{middleware,adminMiddleware}= require('../middlewares/Authmiddleware')

router.get("/food",middleware,Foods)
router.get("/foods/:name",middleware,Search)
router.post("/addNewfood",middleware,adminMiddleware,AddNewFood)

module.exports = router;