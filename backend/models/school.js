import mongoose from "mongoose";

const schoolSchema = new mongoose.Schema(
    
    {
        schoolName:{
            type:String,
            required:true
        },

        email:{
            type:String,
            required:true,
            unique:true
        },

        phone:{
            type:String,
            required:true
        },

        address:{
            type:String,
            required:true
        },


        isActive:{
            type:Boolean,
            default:true
        }
    },

    {
        timestamps:true
    }
);

const School = mongoose.model("School", schoolSchema)

export default School;
