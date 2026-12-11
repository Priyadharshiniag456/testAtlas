const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
//////getting Route Configurations ///////////
const userRoutes = require('./routes/userRoutes')
const foodRoutes = require('./routes/foodRoutes')
const trackRoutes = require('./routes/trackRoutes')


/////////creating a server///////////////
const app = express()


///////Applying middlewares and security to all routed
app.use(express.json());
app.use(helmet());
app.use(cors());


app.use("/api/users",userRoutes)
app.use("/api/tracks",trackRoutes)
app.use("/api/foods",foodRoutes)



module.exports = app;
