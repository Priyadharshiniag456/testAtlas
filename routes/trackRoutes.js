const express = require('express');
const router = express.Router()

const {addfoodTrack,mytrack,mytrackDate} = require('../controllers/trackControllers')
const {middleware,adminMiddleware} = require('../middlewares/Authmiddleware')

router.post("/addfoodTrack",middleware,addfoodTrack)
router.get("/mytrack/:id",middleware,mytrack)
router.get("/mytrack/:id/:date",middleware,mytrackDate)

module.exports = router;