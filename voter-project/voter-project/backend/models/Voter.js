// backend/models/Voter.js
const mongoose = require("mongoose");

const voterSchema = new mongoose.Schema(
  {
    id: String,         // optional: your original register ID like 'WB/20/...'
    epic: String,       // optional EPIC
    name: String,
    age: Number,
    gender: String,
    house: String,      // or address
    address: String,    // if you prefer full address
    relative: String,   // relative name
    relation: String,   // relation type: Father/Mother/Son/...
    partNo: String      // register part number
  },
  { timestamps: true }
);

module.exports = mongoose.model("Voter", voterSchema);
