import School from "../models/school.js";
import User from "../models/user.js";
import { isValidPhoneNumber } from "../utils/phoneValidation.js";

const normalizeLocation = (location) => {
  const latitude = Number(location?.latitude);
  const longitude = Number(location?.longitude);
  const radiusMeters = Number(location?.radiusMeters || 200);

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    !Number.isFinite(radiusMeters) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180 ||
    radiusMeters < 10
  ) {
    return null;
  }

  return { latitude, longitude, radiusMeters };
};

const countSchoolUsers = (schoolId, role) =>
  User.countDocuments({
    role,
    $or: [{ schoolId }, { schoolId: schoolId.toString() }],
  });

export const getMyAttendanceLocation = async (req, res) => {
  try {
    const school = await School.findById(req.user.schoolId).select(
      "schoolName attendanceLocation",
    );

    if (!school) return res.status(404).json({ message: "School not found" });

    res.status(200).json({
      schoolName: school.schoolName,
      attendanceLocation: school.attendanceLocation || null,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateMyAttendanceLocation = async (req, res) => {
  try {
    const attendanceLocation = normalizeLocation(req.body.attendanceLocation);

    if (!attendanceLocation) {
      return res.status(400).json({
        message: "Please provide valid latitude, longitude, and radius.",
      });
    }

    const school = await School.findByIdAndUpdate(
      req.user.schoolId,
      { attendanceLocation },
      { new: true, runValidators: true },
    ).select("schoolName attendanceLocation");

    if (!school) return res.status(404).json({ message: "School not found" });

    res
      .status(200)
      .json({ message: "Attendance location saved successfully", school });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createSchool = async (req, res) => {
  try {
    const { schoolName, email, phone, address } = req.body;

    if (!isValidPhoneNumber(phone)) {
      return res.status(400).json({
        message: "Phone number must be exactly 10 digits.",
      });
    }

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
    const { schoolName, email, phone, address } = req.body;

    if (!isValidPhoneNumber(phone)) {
      return res.status(400).json({
        message: "Phone number must be exactly 10 digits.",
      });
    }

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
    const schools = await School.find().sort({ schoolName: 1 });
    const schoolsWithCounts = await Promise.all(
      schools.map(async (school) => {
        const [students, teachers, admins, parents] = await Promise.all([
          countSchoolUsers(school._id, "student"),
          countSchoolUsers(school._id, "teacher"),
          countSchoolUsers(school._id, "admin"),
          countSchoolUsers(school._id, "parent"),
        ]);

        return {
          ...school.toObject(),
          students,
          teachers,
          studentCount: students,
          teacherCount: teachers,
          admins,
          parents,
          totalStrength: students + teachers,
        };
      }),
    );

    res.status(200).json(schoolsWithCounts);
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
