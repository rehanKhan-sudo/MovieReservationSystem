const mongoose = require('mongoose');

const adverSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  date: {
    type: Date,
    default: Date.now
  },
  message: { type: String, required: true },
 
});

module.exports = mongoose.model('Advertisement', adverSchema);
