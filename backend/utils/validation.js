const ALLOWED_SLOTS = ['17:00', '18:00', '19:00', '20:00', '21:00', '22:00'];

function isValidDateString(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() + 1 === m && date.getDate() === d;
}

function isAllowedSlot(slot) {
  return typeof slot === 'string' && ALLOWED_SLOTS.includes(slot);
}

function getLocalDateString(now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isPastDateOrSlot(dateStr, slotStr) {
  const now = new Date();
  const todayStr = getLocalDateString(now);

  if (dateStr < todayStr) {
    return true;
  }
  if (dateStr === todayStr) {
    const [slotHour, slotMin] = slotStr.split(':').map(Number);
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const slotMinutes = slotHour * 60 + slotMin;
    return slotMinutes <= currentMinutes;
  }
  return false;
}

module.exports = {
  ALLOWED_SLOTS,
  isValidDateString,
  isAllowedSlot,
  isPastDateOrSlot,
};
