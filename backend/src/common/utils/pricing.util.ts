export const DEFAULT_PRICING = {
  u23: 70000,
  happyWednesday: 79000,
  weekday: {
    adult: 115000,
    child: 68000,
    elder: 83000
  },
  weekend: {
    adult: 135000,
    child: 68000,
    elder: 93000
  },
  surcharge: {
    normal: 5000,
    vip: 8000,
    sweetbox: 10000,
    threeD: 32000,
    holiday: 11000
  },
  fourDx: {
    weekday: {
      adult: 153000,
      childElder: 123000,
      u23: 133000
    },
    weekend: {
      adult: 183000,
      childElder: 153000,
      u23: 133000
    },
    surcharge: {
      normal: 5000,
      vip: 8000,
      sweetbox: 10000,
      threeD: 32000,
      holiday: 11000
    }
  }
};

/**
 * Helper to get the day of the week in Asia/Ho_Chi_Minh timezone.
 * Returns 0 = Sunday, 1 = Monday, ..., 6 = Saturday.
 */
export function getICTDay(dateInput: Date | string): number {
  const date = new Date(dateInput);
  const ictString = date.toLocaleString('en-US', { timeZone: 'Asia/Ho_Chi_Minh' });
  return new Date(ictString).getDay();
}

/**
 * Helper to check if a date is a solar public holiday in Vietnam.
 * Solar holidays:
 * - 01/01 (New Year)
 * - 04/30 (Victory Day)
 * - 05/01 (Labor Day)
 * - 09/02 (National Day)
 * - 09/03 (National Day Extra)
 */
export function isICTHoliday(dateInput: Date | string): boolean {
  const date = new Date(dateInput);
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Ho_Chi_Minh',
    month: '2-digit',
    day: '2-digit'
  });
  const parts = formatter.formatToParts(date);
  const month = parts.find(p => p.type === 'month')?.value || '';
  const day = parts.find(p => p.type === 'day')?.value || '';
  const md = `${month}-${day}`;
  return ['01-01', '04-30', '05-01', '09-02', '09-03'].includes(md);
}

export interface SeatPriceBreakdown {
  basePrice: number;
  reservationFee: number;
  totalPrice: number;
}

/**
 * Calculates dynamic ticket price breakdown (base price vs reservation fee) for a single showtime seat.
 */
export function calculateSeatPriceBreakdown(
  pricing: any,
  roomType: string,
  seatType: string,
  startTime: Date | string
): SeatPriceBreakdown {
  const p = pricing || DEFAULT_PRICING;
  const day = getICTDay(startTime);
  const isWednesday = day === 3;
  const isWeekend = day === 0 || day === 5 || day === 6; // Friday, Saturday, Sunday
  const isHoliday = isICTHoliday(startTime);

  let basePrice = 0;
  const rt = (roomType || '2D').toUpperCase();
  let st = (seatType || 'normal').toLowerCase();
  if (st === 'couple') st = 'sweetbox';

  if (rt === '4DX') {
    // 4DX Pricing Model
    if (isWeekend) {
      basePrice = p.fourDx?.weekend?.adult || DEFAULT_PRICING.fourDx.weekend.adult;
    } else {
      basePrice = p.fourDx?.weekday?.adult || DEFAULT_PRICING.fourDx.weekday.adult;
    }

    // Apply holiday surcharge if it is a holiday
    if (isHoliday) {
      basePrice += p.fourDx?.surcharge?.holiday || DEFAULT_PRICING.fourDx.surcharge.holiday;
    }
  } else {
    // Standard (2D, 3D, IMAX) Pricing Model
    if (isWednesday) {
      basePrice = p.happyWednesday || DEFAULT_PRICING.happyWednesday;
    } else if (isWeekend) {
      basePrice = p.weekend?.adult || DEFAULT_PRICING.weekend.adult;
    } else {
      basePrice = p.weekday?.adult || DEFAULT_PRICING.weekday.adult;
    }

    // 3D Room Type Surcharge (Weekend vs Weekday scale)
    if (rt === '3D') {
      const threeDSurcharge = p.surcharge?.threeD || DEFAULT_PRICING.surcharge.threeD;
      if (isWeekend) {
        basePrice += Math.round(threeDSurcharge * 1.65); // e.g. 32000 * 1.65 = 53000
      } else {
        basePrice += threeDSurcharge;
      }
    }

    // Apply holiday surcharge if it is a holiday
    if (isHoliday) {
      basePrice += p.surcharge?.holiday || DEFAULT_PRICING.surcharge.holiday;
    }
  }

  // Add Reservation Fee based on Seat Type (Normal, VIP, Couple/Sweetbox)
  let reservationFee = 5000;
  if (st === 'vip') {
    reservationFee = p.surcharge?.vip || DEFAULT_PRICING.surcharge.vip;
  } else if (st === 'sweetbox' || st === 'couple') {
    reservationFee = p.surcharge?.sweetbox || DEFAULT_PRICING.surcharge.sweetbox;
  } else {
    reservationFee = p.surcharge?.normal || DEFAULT_PRICING.surcharge.normal;
  }

  return {
    basePrice,
    reservationFee,
    totalPrice: basePrice + reservationFee,
  };
}

/**
 * Calculates dynamic ticket price for a single showtime seat.
 * All online transactions default to 'adult' demographic rates as per note:
 * "Giá vé khi đặt trực tuyến là vé người lớn. Trẻ em, U22, người cao tuổi vui lòng mua tại quầy".
 */
export function calculateSeatPrice(
  pricing: any,
  roomType: string,
  seatType: string,
  startTime: Date | string
): number {
  return calculateSeatPriceBreakdown(pricing, roomType, seatType, startTime).totalPrice;
}
