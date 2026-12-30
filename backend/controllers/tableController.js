const mongoose = require('mongoose');
const Table = require('../models/Table');
const { logAudit } = require('../services/auditService');

async function getTables(req, res) {
  try {
    const tables = await Table.find().sort({ number: 1 });
    res.json({ tables });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch tables.' });
  }
}

async function createTable(req, res) {
  try {
    const number = Number(req.body.number);
    const capacity = Number(req.body.capacity);
    if (!Number.isInteger(number) || number < 1 || !Number.isInteger(capacity) || capacity < 1) {
      return res.status(400).json({ error: 'Valid positive integer number and capacity are required.' });
    }

    const table = await Table.create({ number, capacity, enabled: true });
    logAudit(req, {
      action: 'table.create',
      targetType: 'table',
      targetId: table._id,
      result: 'success',
      changes: { number: table.number, capacity: table.capacity, enabled: table.enabled },
    });
    res.status(201).json({ table });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'A table with this number already exists.' });
    }
    res.status(500).json({ error: 'Failed to create table.' });
  }
}

async function updateTable(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid table ID.' });
    }

    const updates = {};
    if (req.body.number !== undefined) {
      const number = Number(req.body.number);
      if (!Number.isInteger(number) || number < 1) {
        return res.status(400).json({ error: 'Table number must be a positive integer.' });
      }
      updates.number = number;
    }
    if (req.body.capacity !== undefined) {
      const capacity = Number(req.body.capacity);
      if (!Number.isInteger(capacity) || capacity < 1) {
        return res.status(400).json({ error: 'Capacity must be a positive integer.' });
      }
      updates.capacity = capacity;
    }
    if (req.body.enabled !== undefined) {
      updates.enabled = Boolean(req.body.enabled);
    }

    const table = await Table.findByIdAndUpdate(id, updates, { new: true });
    if (!table) {
      return res.status(404).json({ error: 'Table not found.' });
    }
    logAudit(req, {
      action: 'table.update',
      targetType: 'table',
      targetId: table._id,
      result: 'success',
      changes: updates,
    });
    res.json({ table });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'A table with this number already exists.' });
    }
    res.status(500).json({ error: 'Failed to update table.' });
  }
}

module.exports = { getTables, createTable, updateTable };
