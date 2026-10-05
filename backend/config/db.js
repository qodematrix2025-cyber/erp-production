import mongoose from "mongoose";

const connectDB = async (req,res) => {
    try {
       await mongoose.connect(process.env.MONGO_URI, {
         maxPoolSize: 10,
         minPoolSize: 5,
         serverSelectionTimeoutMS: 5000,
         socketTimeoutMS: 45000,
         connectTimeoutMS: 10000,
         retryWrites: true,
         w: 'majority',
         maxIdleTimeMS: 60000,
       }) 
       console.log(`MongoDB is connected successfully`)
       console.log("Connected Database:", mongoose.connection.db.databaseName);
    } catch (error) {
       console.log(error) 
    }
}


export default connectDB;