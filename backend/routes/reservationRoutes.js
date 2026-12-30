const express = require('express');
const { authenticate, requireRole } = require('../middleware/auth');
const rateLimitReservations = require('../middleware/rateLimit');
const {
  createReservation,
  getMyReservations,
  cancelMyReservation,
  createWalkIn,
  searchReservations,
  arriveReservation,
  clearReservation,
  noShowReservation,
} = require('../controllers/reservationController');

const router = express.Router();

router.get('/mine', authenticate, requireRole('guest', 'host'), getMyReservations);
router.get('/search', authenticate, requireRole('host'), searchReservations);
router.post('/', authenticate, requireRole('guest', 'host'), rateLimitReservations, createReservation);
router.post('/walk-in', authenticate, requireRole('host'), createWalkIn);
router.patch('/:id/cancel', authenticate, requireRole('guest', 'host'), cancelMyReservation);
router.patch('/:id/arrive', authenticate, requireRole('host'), arriveReservation);
router.patch('/:id/clear', authenticate, requireRole('host'), clearReservation);
router.patch('/:id/no-show', authenticate, requireRole('host'), noShowReservation);

module.exports = router;
