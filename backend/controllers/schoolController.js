import School from "../models/school.js";

export const createSchool = async (req, res) => {
  try {
    const { schoolName, email, phone, address } = req.body;

    // check existing school
    const existingSchool = await School.findOne({ email });

    if (existingSchool) {
      return res.status(400).json({
        message: "School already exists",
      });
    }

    // Create school
    const school = await School.create({
      schoolName,
      email,
      phone,
      address,
      
    });

    res.status(201).json({
      message: "School created successfully",
      school,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const updateSchool = async (req, res) => {
  try {
    const { schoolName, email, phone, address} = req.body;

    const school = await School.findByIdAndUpdate(
      req.params.id,
      {
        schoolName,
        email,
        phone,
        address,
        
      },
      {
        new: true,
      },
    );

    if (!school) {
      return res.status(404).json({
        message: "School not found",
      });
    }

    res.status(200).json({
      message: "School updated successfully",
      school,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getSchools = async (req, res) => {
  try {
    const schools = await School.find();

    res.status(200).json(schools);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const deleteSchool = async (req, res) => {
  try {
    const school = await School.findByIdAndDelete(req.params.id);

    if (!school) {
      return res.status(404).json({
        message: "School not found",
      });
    }

    res.status(200).json({
      message: "School deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
