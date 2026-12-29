export function evaluateCancelEligibility(booking) {
  if (booking.status === 'cancelled') {
    return {
      allowed: false,
      statusCode: 409,
      error: 'Lịch này đã được hủy trước đó',
    };
  }

  return {allowed: true};
}
