const mongoose = require("mongoose");

const borrowerSchema = new mongoose.Schema({
  name: String,
  phone: String,
  loanAmount: Number
});

module.exports = mongoose.model("Borrower", borrowerSchema);
