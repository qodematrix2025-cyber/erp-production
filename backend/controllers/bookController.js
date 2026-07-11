import Book from "../models/book.js";

export const createBook = async (req, res) => {
  try {
    const { title, author, isbn, quantity } = req.body;

    // Quantity validation
    if (quantity <= 0) {
      return res.status(400).json({
        message: "Quantity must be greater than 0",
      });
    }

    // check duplicate isbn
    const existingBook = await Book.findOne({
      isbn,
      schoolId: req.user.schoolId,
    });

    if (existingBook) {
      return res.status(400).json({
        message: "Book already exists",
      });
    }

    // create book
    const book = await Book.create({
      title,
      author,
      isbn,
      quantity,
      availableCopies: quantity,
      schoolId: req.user.schoolId,
    });

    res.status(201).json({
      message: "Book added successfully",
      book,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getAllBooks = async (req, res) => {
  try {
    const books = await Book.find({
      schoolId: req.user.schoolId,
    });

    res.status(200).json({
      message: "Books fetched successfully",
      books,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getSingleBook = async (req, res) => {
  try {
    const { bookId } = req.params;

    const book = await Book.findById(bookId);

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    res.status(200).json({
      message: "Book fetched successfully",
      book,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const updateBook = async (req, res) => {
  try {
    const { bookId } = req.params;

    const book = await Book.findById(bookId);

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    // Validation here
    const { quantity } = req.body;

    if (quantity !== undefined && quantity <= 0) {
      return res.status(400).json({
        message: "Quantity must be greater than 0",
      });
    }

    const issuedBooks = book.quantity - book.availableCopies;

    const updatedQuantity =
      req.body.quantity !== undefined
        ? Number(req.body.quantity)
        : book.quantity;

    if (updatedQuantity < issuedBooks) {
      return res.status(400).json({
        message: "Quantity cannot be less than issued books",
      });
    }

    book.quantity = updatedQuantity;

    book.availableCopies = updatedQuantity - issuedBooks;

    await book.save();

    res.status(200).json({
      message: "Book updated successfully",
      book,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const deleteBook = async (req, res) => {
  try {
    const { bookId } = req.params;

    const book = await Book.findById(bookId);

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    await Book.findByIdAndDelete(bookId);

    res.status(200).json({
      message: "Book deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
