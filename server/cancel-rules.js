export function getCurrentTime(nowInput = process.env.APP_NOW) {
  if (nowInput) {
    const parsed = new Date(nowInput);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  return new Date();
}

export function parseBookingStart(date, startTime) {
  const [year, month, day] = String(date).split('-').map(Number);
  const [hours, minutes] = String(startTime).split(':').map(Number);
  return new Date(year, month - 1, day, hours, minutes, 0, 0);
}

export function evaluateCancelEligibility(booking, now = getCurrentTime()) {
  if (booking.status === 'cancelled') {
    return {
      allowed: false,
      statusCode: 409,
      error: 'Lịch này đã được hủy trước đó',
    };
  }

  const startAt = parseBookingStart(booking.date, booking.startTime);
  if (startAt.getTime() <= now.getTime()) {
    return {
      allowed: false,
      statusCode: 409,
      error: 'Không thể hủy lịch đã bắt đầu',
    };
  }

  return {allowed: true};
}
