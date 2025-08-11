const mongoose = require('mongoose');

const showtimeSchema = new mongoose.Schema({
  movie: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie' },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  showdate: Date,
  showtime: { type: String, required: true },
  theater: { type: String, required: true },
  selectedSeats: { type: String, required: true },
  totalPriceInput: { type: String, required: true },
});

module.exports = mongoose.model('Showtime', showtimeSchema);
