const express = require('express');
const mongoose = require('mongoose');
const Table = require('../models/Table');
const Reservation = require('../models/Reservation');

const router = express.Router();

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function emitFloorUpdate(req, date, slot) {
  const io = req.app.get('io');
  if (io) {
    io.emit('floorUpdated', { date, slot });
  }
}

// GET /api/availability?date=YYYY-MM-DD&slot=HH:MM&partySize=N
router.get('/availability', async (req, res) => {
  try {
    const { date, slot, partySize } = req.query;
    const size = Number(partySize);

    if (!date || typeof date !== 'string' || !slot || typeof slot !== 'string' || !Number.isInteger(size) || size < 1) {
      return res.status(400).json({ error: 'Valid date, slot, and positive integer partySize are required.' });
    }

    const activeReservations = await Reservation.find({ date, slot, active: true }).select('tableId');
    const reservedTableIds = activeReservations.map((r) => r.tableId);

    const availableTables = await Table.find({
      capacity: { $gte: size },
      _id: { $nin: reservedTableIds },
    }).sort({ number: 1 });

    res.json({ tables: availableTables });
  } catch (err) {
    res.status(500).json({ error: 'Failed to check availability.' });
  }
});

// POST /api/reservations
router.post('/reservations', async (req, res) => {
  try {
    const { tableId, date, slot, partySize, guestName } = req.body;
    const size = Number(partySize);

    if (
      !tableId ||
      !isValidObjectId(tableId) ||
      !date ||
      typeof date !== 'string' ||
      !slot ||
      typeof slot !== 'string' ||
      !Number.isInteger(size) ||
      size < 1 ||
      !guestName ||
      typeof guestName !== 'string' ||
      !guestName.trim()
    ) {
      return res.status(400).json({ error: 'Valid tableId, date, slot, partySize, and guestName are required.' });
    }

    const table = await Table.findById(tableId);
    if (!table) {
      return res.status(404).json({ error: 'Table not found.' });
    }
    if (size > table.capacity) {
      return res.status(400).json({ error: `Party size (${size}) exceeds table capacity (${table.capacity}).` });
    }

    const reservation = await Reservation.create({
      tableId,
      date,
      slot,
      partySize: size,
      guestName: guestName.trim(),
      status: 'reserved',
      active: true,
    });

    emitFloorUpdate(req, date, slot);
    res.status(201).json({ reservation });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Table is already reserved for this date and slot.' });
    }
    res.status(500).json({ error: 'Failed to create reservation.' });
  }
});

// GET /api/floor?date=YYYY-MM-DD&slot=HH:MM
router.get('/floor', async (req, res) => {
  try {
    const { date, slot } = req.query;

    if (!date || typeof date !== 'string' || !slot || typeof slot !== 'string') {
      return res.status(400).json({ error: 'Valid date and slot are required.' });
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
        status: reservation ? reservation.status : 'available',
        reservation,
      };
    });

    res.json({ floor });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch floor status.' });
  }
});

// PATCH /api/reservations/:id/arrive
router.patch('/reservations/:id/arrive', async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid reservation ID.' });
    }

    const reservation = await Reservation.findById(id);
    if (!reservation) {
      return res.status(404).json({ error: 'Reservation not found.' });
    }
    if (!reservation.active || reservation.status === 'cleared') {
      return res.status(400).json({ error: 'Reservation is no longer active.' });
    }

    reservation.status = 'seated';
    await reservation.save();

    emitFloorUpdate(req, reservation.date, reservation.slot);
    res.json({ reservation });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark reservation as arrived.' });
  }
});

// PATCH /api/reservations/:id/clear
router.patch('/reservations/:id/clear', async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid reservation ID.' });
    }

    const reservation = await Reservation.findById(id);
    if (!reservation) {
      return res.status(404).json({ error: 'Reservation not found.' });
    }

    reservation.status = 'cleared';
    reservation.active = false;
    await reservation.save();

    emitFloorUpdate(req, reservation.date, reservation.slot);
    res.json({ reservation });
  } catch (err) {
    res.status(500).json({ error: 'Failed to clear reservation.' });
  }
});

module.exports = router;
