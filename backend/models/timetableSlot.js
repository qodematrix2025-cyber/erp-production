import mongoose from "mongoose";

const timetableSlotSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "School",
      required: true,
    },

    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Class",
      required: true,
    },

    slotName: {
      type: String,
      required: true,
    },

    startTime: {
      type: String,
      required: true,
    },

    endTime: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      enum: ["period", "assembly", "break", "lunch"],
      default: "period",
    },
  },
  {
    timestamps: true,
  }
);

const TimetableSlot = mongoose.model(
  "TimetableSlot",
  timetableSlotSchema
);

export default TimetableSlot;