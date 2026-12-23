const express = require('express')
const environments = require('./config/environment')
const routes = require('./routes/index')
const errorHandler = require("./utils/errorHandler")
const cors = require('cors');
const path = require('path')

const app = express()

const corsOptions = {
    origin: ['https://fullstack-batch-5-fe.vercel.app', 'http://localhost:5173'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
};


app.use(cors(corsOptions));



const connectDB = require("./config/datbase")



connectDB()


app.use(express.json())


app.use(express.static(path.join(__dirname, '../public')));


app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'Server Running'
    })
})

app.use("/api", routes)



// error handle middleware
app.use(errorHandler)







// server start
app.listen(environments.port || 4000, (err) => {
    if (err) {
        console.log("Error while starting server")
    } else {
        console.log(`server is running on port ${environments.port}`)
    }
})