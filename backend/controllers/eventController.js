import Event from "../models/event.js";

export const createEvent = async (req, res) => {
  try {
    const { title, description, eventDate, location, eventType } = req.body;

    // Validate required fields
    if (!title || !description || !eventDate || !location) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // Check duplicate event in the same school
    const existingEvent = await Event.findOne({
      title: title.trim(),
      eventDate,
      schoolId: req.user.schoolId,
    });

    if (existingEvent) {
      return res.status(400).json({
        message: "Event already exists",
      });
    }

    // Create event
    const event = await Event.create({
      title: title.trim(),
      description: description.trim(),
      eventDate,
      location: location.trim(),
      eventType,
      createdBy: req.user.id,
      schoolId: req.user.schoolId,
    });

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      event,
    });
  } catch (error) {
    console.error("Create Event Error:", error);

    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const getAllEvents = async (req, res) => {
  try {
    const events = await Event.find({
      schoolId: req.user.schoolId,
    })
      .populate("createdBy", "name role")
      .sort({ eventDate: 1 });

    res.status(200).json({
      message: "Events fetched successfully",

      events,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getSingleEvent = async (req, res) => {
  try {
    const { eventId } = req.params;

    const event = await Event.findOne({
      _id: eventId,
      schoolId: req.user.schoolId,
    }).populate("createdBy", "name role");

    if (!event) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    res.status(200).json({
      message: "Event fetched successfully",
      event,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const updateEvent = async (req, res) => {
  try {
    const { eventId } = req.params;

    const event = await Event.findOne({
      _id: eventId,
      schoolId: req.user.schoolId,
    });

    if (!event) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: eventId,
        schoolId: req.user.schoolId,
      },
      req.body,
      { new: true },
    );

    res.status(200).json({
      message: "Event updated successfully",

      updatedEvent,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const deleteEvent = async (req, res) => {
  try {
    const { eventId } = req.params;

    const event = await Event.findOne({
      _id: eventId,
      schoolId: req.user.schoolId,
    });

    if (!event) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    await Event.findOneAndDelete({
      _id: eventId,
      schoolId: req.user.schoolId,
    });

    res.status(200).json({
      message: "Event deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
