const Table = require('../models/Table');
const Reservation = require('../models/Reservation');
const {
  isValidDateString,
  isAllowedSlot,
  isPastDateOrSlot,
} = require('../utils/validation');

async function getAvailability(req, res) {
  try {
    const { date, slot, partySize } = req.query;
    const size = Number(partySize);

    if (!isValidDateString(date) || !isAllowedSlot(slot) || !Number.isInteger(size) || size < 1) {
      return res.status(400).json({ error: 'Valid YYYY-MM-DD date, allowed slot, and positive integer partySize are required.' });
    }
    if (isPastDateOrSlot(date, slot)) {
      return res.status(400).json({ error: 'Cannot check availability for a past date or time slot.' });
    }

    const activeReservations = await Reservation.find({ date, slot, active: true }).select('tableId');
    const reservedTableIds = activeReservations.map((r) => r.tableId);

    const availableTables = await Table.find({
      enabled: true,
      capacity: { $gte: size },
      _id: { $nin: reservedTableIds },
    }).sort({ number: 1 });

    res.json({ tables: availableTables });
  } catch (err) {
    res.status(500).json({ error: 'Failed to check availability.' });
  }
}

module.exports = { getAvailability };
