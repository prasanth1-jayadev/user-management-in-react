import express, { json } from "express"
import mongoose from "mongoose"
import cookieParser from "cookie-parser"
import  authRoutes from "./routes/auth.js"
import userRoutes from "./routes/users.js"
import "dotenv/config";


const app = express()
app.use(express.json())
app.use(cookieParser())
app.use("/api/auth",authRoutes)
app.use("/api/users",userRoutes)


app.use((err,req,res,next)=>{
    if(err.code == 11000) return res.status(400).json({message:"Email already registered"})
        if(err.name =="CastError" ) return res.status(400). json({message:"Invalid Id"})

       console.error(err)

       res.status(500) .json({message :"Something went wrong"})
})






await mongoose.connect(process.env.MONGO_URI);
app.listen(process.env.PORT, () => console.log("Server running on port " + process.env.PORT));