import Book from "../models/book.js";
import BookIssue from "../models/bookIssue.js";

export const issueBook = async (req, res) => {
  try {
    const { bookId, studentId } = req.body;

    // check book exists
    const book = await Book.findById(bookId);

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    // check available copies
    if (book.availableCopies <= 0) {
      return res.status(400).json({
        message: "No copies available",
      });
    }

    // prevent duplicate issue
    const existingIssue = await BookIssue.findOne({
      bookId,
      studentId,
      status: "issued",
    });

    if (existingIssue) {
      return res.status(400).json({
        message: "Book already issued to this student",
      });
    }

    const dueDate = new Date();

    dueDate.setDate(dueDate.getDate() + 14);

    // create issue record
    const issue = await BookIssue.create({
      bookId,
      studentId,
      schoolId: req.user.schoolId,
      dueDate,
    });

    // reduce available copies
    book.availableCopies -= 1;

    await book.save();

    res.status(201).json({
      message: "Book issued successfully",
      issue,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const returnBook = async (req, res) => {
  try {
    const { issueId } = req.params;

    // check existing issue record exists
    const issue = await BookIssue.findById(issueId);

    if (issue.schoolId.toString() !== req.user.schoolId.toString()) {
      return res.status(403).json({
        message: "Unauthorized access",
      });
    }

    if (!issue) {
      return res.status(404).json({
        message: "Issue record not found",
      });
    }

    //check already returned
    if (issue.status === "returned") {
      return res.status(400).json({
        message: "Book already returned",
      });
    }

    //find book
    const book = await Book.findById(issue.bookId);

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    // Update issue record
    let fine = 0;

    if (issue.dueDate) {
      const today = new Date();

      if (today > issue.dueDate) {
        const overdueDays = Math.ceil(
          (today - issue.dueDate) / (1000 * 60 * 60 * 24),
        );

        fine = overdueDays * 10;
      }
    }

    issue.status = "returned";
    issue.returnDate = new Date();
    issue.fineAmount = fine;
    issue.finePaid = false;

    await issue.save();

    // Increase available copies
    book.availableCopies += 1;

    await book.save();

    res.status(200).json({
      message: "Book returned successfully",
      issue,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getAllIssuedBooks = async (req, res) => {
  try {
    const issues = await BookIssue.find({
      schoolId: req.user.schoolId,
      status: "issued",
    })
      .populate("studentId", "name email")
      .populate("bookId", "title");

    const today = new Date();

    const updatedIssues = issues.map((issue) => {
      let currentFine = issue.fineAmount;

      if (issue.status === "issued" && issue.dueDate && issue.dueDate < today) {
        const overdueDays = Math.ceil(
          (today - issue.dueDate) / (1000 * 60 * 60 * 24),
        );

        currentFine = overdueDays * 10;
      }

      return {
        ...issue.toObject(),
        overdue:
          issue.status === "issued" && issue.dueDate && issue.dueDate < today,
        currentFine,
      };
    });

    res.status(200).json({
      message: "Issued books fetched successfully",
      issues: updatedIssues,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getMyIssuedBooks = async (req, res) => {
  try {
    const issues = await BookIssue.find({
      studentId: req.user.id,
    }).populate("bookId", "title author isbn");

    const today = new Date();

    const updatedIssues = issues.map((issue) => {
      let currentFine = issue.fineAmount;

      if (issue.status === "issued" && issue.dueDate && issue.dueDate < today) {
        const overdueDays = Math.ceil(
          (today - issue.dueDate) / (1000 * 60 * 60 * 24),
        );

        currentFine = overdueDays * 10;
      }

      return {
        ...issue.toObject(),
        currentFine,
      };
    });

    res.status(200).json({
      message: "My issued books fetched successfully",
      issues: updatedIssues,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const markFinePaid = async (req, res) => {
  try {
    const { issueId } = req.params;

    const issue = await BookIssue.findById(issueId);

    if (!issue) {
      return res.status(404).json({
        message: "Issue record not found",
      });
    }

    if (issue.fineAmount <= 0) {
      return res.status(400).json({
        message: "No fine pending",
      });
    }

    issue.finePaid = true;

    await issue.save();

    res.status(200).json({
      message: "Fine marked as paid successfully",
      issue,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getPendingBooks = async (req, res) => {
  try {
    const pendingBooks = await BookIssue.find({
      schoolId: req.user.schoolId,
      status: "issued",
    })
      .populate("studentId", "name")
      .populate("bookId", "title author");

    const today = new Date();

    const updatedPendingBooks = pendingBooks.map((issue) => {
      let currentFine = 0;

      if (issue.dueDate && issue.dueDate < today) {
        const overdueDays = Math.ceil(
          (today - issue.dueDate) / (1000 * 60 * 60 * 24),
        );

        currentFine = overdueDays * 10;
      }

      return {
        ...issue.toObject(),
        currentFine,
      };
    });

    res.status(200).json({
      success: true,
      pendingBooks: updatedPendingBooks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getBookHistory = async (req, res) => {
  try {
    const query = {
      schoolId: req.user.schoolId,
    };

    if (req.query.studentId) {
      query.studentId = req.query.studentId;
    }

    if (req.query.status) {
      query.status = req.query.status;
    }

    let history = await BookIssue.find(query)
      .populate("bookId", "title author isbn")
      .populate("studentId", "name email classId")
      .sort({ createdAt: -1 });

    if (req.query.classId) {
      history = history.filter(
        (item) => item.studentId?.classId?.toString() === req.query.classId,
      );
    }

    const today = new Date();

    history = history.map((issue) => {
      let currentFine = issue.fineAmount;

      if (issue.status === "issued" && issue.dueDate && issue.dueDate < today) {
        const overdueDays = Math.ceil(
          (today - issue.dueDate) / (1000 * 60 * 60 * 24),
        );

        currentFine = overdueDays * 10;
      }

      return {
        ...issue.toObject(),
        currentFine,
      };
    });

    res.status(200).json({
      success: true,
      count: history.length,
      history,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
