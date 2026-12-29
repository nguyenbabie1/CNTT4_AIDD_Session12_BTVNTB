const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_24H_PATTERN = /^\d{2}:\d{2}$/;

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
  if (
    typeof date !== 'string' ||
    typeof startTime !== 'string' ||
    !ISO_DATE_PATTERN.test(date) ||
    !TIME_24H_PATTERN.test(startTime)
  ) {
    return new Date(Number.NaN);
  }
  const [year, month, day] = date.split('-').map(Number);
  const [hours, minutes] = startTime.split(':').map(Number);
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
  if (Number.isNaN(startAt.getTime())) {
    return {
      allowed: false,
      statusCode: 400,
      error: 'Thời gian lịch đặt không hợp lệ',
    };
  }

  if (startAt.getTime() <= now.getTime()) {
    return {
      allowed: false,
      statusCode: 409,
      error: 'Không thể hủy lịch đã bắt đầu',
    };
  }

  return {allowed: true};
}
