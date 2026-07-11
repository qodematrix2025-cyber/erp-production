import Notice from "../models/notice.js";

export const createNotice = async (req, res) => {
  try {
    const { title, description, audience } = req.body;

    // Check duplicate notice
    const existingNotice = await Notice.findOne({
      title,

      description,

      schoolId: req.user.schoolId,
    });

    if (existingNotice) {
      return res.status(400).json({
        message: "Notice already exists",
      });
    }

    // create notice
    const notice = await Notice.create({
      title,
      description,
      audience,
      postedBy: req.user.id,
      schoolId: req.user.schoolId,
    });

    res.status(201).json({
      message: "Notice created successfully",
      notice,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getAllNotices = async (req, res) => {
  try {
    let notices;

    if (req.user.role === "admin") {
      // Admin sees every notice
      notices = await Notice.find({
        schoolId: req.user.schoolId,
      })
        .populate("postedBy", "name role")
        .sort({ createdAt: -1 });
    } else {
      // Other roles see only their own + all
      const audience =
        req.user.role === "student"
          ? "students"
          : req.user.role === "teacher"
          ? "teachers"
          : "parents";

      notices = await Notice.find({
        schoolId: req.user.schoolId,
        $or: [
          { audience: "all" },
          { audience },
        ],
      })
        .populate("postedBy", "name role")
        .sort({ createdAt: -1 });
    }

    res.status(200).json({
      message: "Notices fetched successfully",
      notices,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const deleteNotice = async (req, res) => {
  try {
    const { id } = req.params;

    const notice = await Notice.findById(id);

    if (!notice) {
      return res.status(404).json({
        message: "Notice not found",
      });
    }

    await notice.deleteOne();

    res.status(200).json({
      message: "Notice deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
