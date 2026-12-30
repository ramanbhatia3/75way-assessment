const Table = require('../models/Table');
const Reservation = require('../models/Reservation');
const { isValidDateString, isAllowedSlot } = require('../utils/validation');

async function getFloor(req, res) {
  try {
    const { date, slot } = req.query;

    if (!isValidDateString(date) || !isAllowedSlot(slot)) {
      return res.status(400).json({ error: 'Valid YYYY-MM-DD date and allowed slot are required.' });
    }

    const [tables, activeReservations] = await Promise.all([
      Table.find().sort({ number: 1 }),
      Reservation.find({ date, slot, active: true }),
    ]);

    const reservationByTableId = new Map(
      activeReservations.map((r) => [r.tableId.toString(), r])
    );

    const floor = tables.map((table) => {
      const reservation = reservationByTableId.get(table._id.toString()) || null;
      return {
        _id: table._id,
        number: table.number,
        capacity: table.capacity,
        enabled: table.enabled,
        status: !table.enabled ? 'disabled' : reservation ? reservation.status : 'available',
        reservation,
      };
    });

    res.json({ floor });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch floor status.' });
  }
}

module.exports = { getFloor };
