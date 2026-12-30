const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema(
  {
    tableId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Table',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    date: {
      type: String,
      required: true,
    },
    slot: {
      type: String,
      required: true,
    },
    partySize: {
      type: Number,
      required: true,
      min: 1,
    },
    guestName: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['reserved', 'seated', 'cleared', 'cancelled', 'no_show'],
      default: 'reserved',
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Unique index on tableId + date + slot for active reservations only
reservationSchema.index(
  { tableId: 1, date: 1, slot: 1 },
  {
    unique: true,
    partialFilterExpression: { active: true },
  }
);

module.exports = mongoose.model('Reservation', reservationSchema);
