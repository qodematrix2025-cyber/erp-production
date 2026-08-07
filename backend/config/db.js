import mongoose from "mongoose";

const connectDB = async (req,res) => {
    try {
       await mongoose.connect(process.env.MONGO_URI) 
       console.log(`MongoDB is connected successfully`)
       console.log("Connected Database:", mongoose.connection.db.databaseName);
    } catch (error) {
       console.log(error) 
    }
}


export default connectDB;