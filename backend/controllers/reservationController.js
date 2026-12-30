const mongoose = require('mongoose');
const Table = require('../models/Table');
const Reservation = require('../models/Reservation');
const { logAudit } = require('../services/auditService');
const {
  isValidDateString,
  isAllowedSlot,
  isPastDateOrSlot,
} = require('../utils/validation');

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function emitFloorUpdate(req, date, slot) {
  const io = req.app.get('io');
  if (io) {
    io.to('host').emit('floorUpdated', { date, slot });
  }
}

async function createReservation(req, res) {
  try {
    const { tableId, date, slot, partySize, guestName } = req.body;
    const size = Number(partySize);

    if (
      !tableId ||
      !isValidObjectId(tableId) ||
      !isValidDateString(date) ||
      !isAllowedSlot(slot) ||
      !Number.isInteger(size) ||
      size < 1 ||
      !guestName ||
      typeof guestName !== 'string' ||
      !guestName.trim()
    ) {
      return res.status(400).json({ error: 'Valid tableId, YYYY-MM-DD date, allowed slot, partySize, and guestName are required.' });
    }
    if (isPastDateOrSlot(date, slot)) {
      return res.status(400).json({ error: 'Cannot book a reservation for a past date or time slot.' });
    }

    const table = await Table.findById(tableId);
    if (!table) {
      return res.status(404).json({ error: 'Table not found.' });
    }
    if (!table.enabled) {
      return res.status(400).json({ error: 'This table is currently disabled.' });
    }
    if (size > table.capacity) {
      return res.status(400).json({ error: `Party size (${size}) exceeds table capacity (${table.capacity}).` });
    }

    const reservation = await Reservation.create({
      tableId,
      userId: req.user.id,
      date,
      slot,
      partySize: size,
      guestName: guestName.trim(),
      status: 'reserved',
      active: true,
    });

    emitFloorUpdate(req, date, slot);
    logAudit(req, {
      action: 'reservation.create',
      targetType: 'reservation',
      targetId: reservation._id,
      result: 'success',
      changes: { tableId, date, slot, partySize: size, status: 'reserved' },
    });
    res.status(201).json({ reservation });
  } catch (err) {
    if (err.code === 11000) {
      logAudit(req, { action: 'reservation.create', targetType: 'reservation', result: 'failure', changes: { reason: 'double_booking' } });
      return res.status(409).json({ error: 'Table is already reserved for this date and slot.' });
    }
    res.status(500).json({ error: 'Failed to create reservation.' });
  }
}

async function getMyReservations(req, res) {
  try {
    const reservations = await Reservation.find({
      userId: req.user.id,
      active: true,
    })
      .populate('tableId', 'number capacity')
      .sort({ date: 1, slot: 1 });

    res.json({ reservations });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch your reservations.' });
  }
}

async function cancelMyReservation(req, res) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid reservation ID.' });
    }

    const reservation = await Reservation.findById(id);
    if (!reservation) {
      return res.status(404).json({ error: 'Reservation not found.' });
    }
    if (!reservation.userId || reservation.userId.toString() !== req.user.id) {
      logAudit(req, { action: 'reservation.cancel', targetType: 'reservation', targetId: id, result: 'denied' });
      return res.status(403).json({ error: 'Forbidden: you can only cancel your own reservations.' });
    }
    if (!reservation.active || reservation.status !== 'reserved') {
      return res.status(400).json({ error: 'Only active reserved bookings can be cancelled.' });
    }

    reservation.status = 'cancelled';
    reservation.active = false;
    await reservation.save();

    emitFloorUpdate(req, reservation.date, reservation.slot);
    logAudit(req, {
      action: 'reservation.cancel',
      targetType: 'reservation',
      targetId: reservation._id,
      result: 'success',
      changes: { status: 'cancelled', active: false },
    });
    res.json({ reservation });
  } catch (err) {
    res.status(500).json({ error: 'Failed to cancel reservation.' });
  }
}

async function createWalkIn(req, res) {
  try {
    const { tableId, date, slot, partySize, guestName } = req.body;
    const size = Number(partySize);

    if (
      !tableId ||
      !isValidObjectId(tableId) ||
      !isValidDateString(date) ||
      !isAllowedSlot(slot) ||
      !Number.isInteger(size) ||
      size < 1 ||
      !guestName ||
      typeof guestName !== 'string' ||
      !guestName.trim()
    ) {
      return res.status(400).json({ error: 'Valid tableId, YYYY-MM-DD date, allowed slot, partySize, and guestName are required.' });
    }

    const table = await Table.findById(tableId);
    if (!table) {
      return res.status(404).json({ error: 'Table not found.' });
    }
    if (!table.enabled) {
      return res.status(400).json({ error: 'This table is currently disabled.' });
    }
    if (size > table.capacity) {
      return res.status(400).json({ error: `Party size (${size}) exceeds table capacity (${table.capacity}).` });
    }

    const reservation = await Reservation.create({
      tableId,
      userId: null,
      date,
      slot,
      partySize: size,
      guestName: guestName.trim(),
      status: 'seated',
      active: true,
    });

    emitFloorUpdate(req, date, slot);
    logAudit(req, {
      action: 'reservation.walk_in',
      targetType: 'reservation',
      targetId: reservation._id,
      result: 'success',
      changes: { tableId, date, slot, partySize: size, status: 'seated' },
    });
    res.status(201).json({ reservation });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Table is already occupied for this date and slot.' });
    }
    res.status(500).json({ error: 'Failed to seat walk-in.' });
  }
}

async function searchReservations(req, res) {
  try {
    const { date, name } = req.query;
    const filter = {};
    if (date && isValidDateString(date)) {
      filter.date = date;
    }
    if (name && typeof name === 'string' && name.trim()) {
      const escaped = name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.guestName = { $regex: escaped, $options: 'i' };
    }

    const reservations = await Reservation.find(filter)
      .populate('tableId', 'number capacity')
      .sort({ date: -1, slot: 1 })
      .limit(50);

    res.json({ reservations });
  } catch (err) {
    res.status(500).json({ error: 'Failed to search reservations.' });
  }
}

async function arriveReservation(req, res) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid reservation ID.' });
    }

    const reservation = await Reservation.findById(id);
    if (!reservation) {
      return res.status(404).json({ error: 'Reservation not found.' });
    }
    if (!reservation.active || reservation.status !== 'reserved') {
      return res.status(400).json({ error: 'Only active reserved parties can be marked as arrived.' });
    }

    reservation.status = 'seated';
    await reservation.save();

    emitFloorUpdate(req, reservation.date, reservation.slot);
    logAudit(req, {
      action: 'reservation.arrive',
      targetType: 'reservation',
      targetId: reservation._id,
      result: 'success',
      changes: { status: 'seated' },
    });
    res.json({ reservation });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark reservation as arrived.' });
  }
}

async function clearReservation(req, res) {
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
    logAudit(req, {
      action: 'reservation.clear',
      targetType: 'reservation',
      targetId: reservation._id,
      result: 'success',
      changes: { status: 'cleared', active: false },
    });
    res.json({ reservation });
  } catch (err) {
    res.status(500).json({ error: 'Failed to clear reservation.' });
  }
}

async function noShowReservation(req, res) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid reservation ID.' });
    }

    const reservation = await Reservation.findById(id);
    if (!reservation) {
      return res.status(404).json({ error: 'Reservation not found.' });
    }
    if (!reservation.active || reservation.status !== 'reserved') {
      return res.status(400).json({ error: 'Only active reserved parties can be marked as no-show.' });
    }

    reservation.status = 'no_show';
    reservation.active = false;
    await reservation.save();

    emitFloorUpdate(req, reservation.date, reservation.slot);
    logAudit(req, {
      action: 'reservation.no_show',
      targetType: 'reservation',
      targetId: reservation._id,
      result: 'success',
      changes: { status: 'no_show', active: false },
    });
    res.json({ reservation });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark reservation as no-show.' });
  }
}

module.exports = {
  createReservation,
  getMyReservations,
  cancelMyReservation,
  createWalkIn,
  searchReservations,
  arriveReservation,
  clearReservation,
  noShowReservation,
};
