const express = require("express");
const router = express.Router();
const Borrower = require("../models/Borrower");
const mongoose = require("mongoose");
const auth = require("../middleware/authMiddleware");

/* ===============================
   CREATE – Add Borrower (PROTECTED)
   POST /api/borrowers/add
================================ */
router.post("/add", auth, async (req, res) => {
  try {
    const { name, phone, loanAmount } = req.body;

    if (!name || !phone || !loanAmount) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const borrower = new Borrower({ name, phone, loanAmount });
    const savedBorrower = await borrower.save();

    res.status(201).json({
      message: "Borrower added successfully",
      borrower: savedBorrower,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ===============================
   READ – Get ALL Borrowers (PROTECTED)
   GET /api/borrowers
================================ */
router.get("/", auth, async (req, res) => {
  try {
    const borrowers = await Borrower.find().sort({ createdAt: -1 });
    res.status(200).json(borrowers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ===============================
   SEARCH – Borrower by name / phone
   GET /api/borrowers/search/:query
================================ */
router.get("/search/:query", auth, async (req, res) => {
  try {
    const query = req.params.query;

    const borrowers = await Borrower.find({
      $or: [
        { name: { $regex: query, $options: "i" } },
        { phone: { $regex: query, $options: "i" } },
      ],
    });

    res.status(200).json(borrowers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ===============================
   DASHBOARD – Stats (PROTECTED)
   GET /api/borrowers/dashboard/stats
================================ */
router.get("/dashboard/stats", auth, async (req, res) => {
  try {
    const totalBorrowers = await Borrower.countDocuments();

    const totalLoanData = await Borrower.aggregate([
      { $group: { _id: null, total: { $sum: "$loanAmount" } } },
    ]);

    const totalLoan =
      totalLoanData.length > 0 ? totalLoanData[0].total : 0;

    res.status(200).json({ totalBorrowers, totalLoan });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ===============================
   READ – Get Borrower by ID
   GET /api/borrowers/:id
================================ */
router.get("/:id", auth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid borrower ID" });
    }

    const borrower = await Borrower.findById(req.params.id);

    if (!borrower) {
      return res.status(404).json({ message: "Borrower not found" });
    }

    res.status(200).json(borrower);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ===============================
   UPDATE – Update Borrower
   PUT /api/borrowers/:id
================================ */
router.put("/:id", auth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid borrower ID" });
    }

    const { name, phone, loanAmount } = req.body;

    const updatedBorrower = await Borrower.findByIdAndUpdate(
      req.params.id,
      { name, phone, loanAmount },
      { new: true, runValidators: true }
    );

    if (!updatedBorrower) {
      return res.status(404).json({ message: "Borrower not found" });
    }

    res.status(200).json({
      message: "Borrower updated successfully",
      borrower: updatedBorrower,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ===============================
   DELETE – Delete Borrower
   DELETE /api/borrowers/:id
================================ */
router.delete("/:id", auth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid borrower ID" });
    }

    const deletedBorrower = await Borrower.findByIdAndDelete(req.params.id);

    if (!deletedBorrower) {
      return res.status(404).json({ message: "Borrower not found" });
    }

    res.status(200).json({ message: "Borrower deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
