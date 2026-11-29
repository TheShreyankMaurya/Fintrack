// Months are identified by a "YYYY-MM" key and handled in UTC.

function formatKey(date) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

function currentMonthKey() {
  return formatKey(new Date());
}

function keyOfDate(date) {
  return formatKey(new Date(date));
}

// Returns { key, start, end } where end is exclusive. Falls back to the current month.
function monthRange(input) {
  const key = /^\d{4}-(0[1-9]|1[0-2])$/.test(input || '') ? input : currentMonthKey();
  const [year, month] = key.split('-').map(Number);
  return {
    key,
    start: new Date(Date.UTC(year, month - 1, 1)),
    end: new Date(Date.UTC(year, month, 1)),
  };
}

function shiftMonth(key, delta) {
  const [year, month] = key.split('-').map(Number);
  return formatKey(new Date(Date.UTC(year, month - 1 + delta, 1)));
}

module.exports = { currentMonthKey, keyOfDate, monthRange, shiftMonth };
