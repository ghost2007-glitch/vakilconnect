import { createContext, useContext, useState } from 'react';
import {
  createBookingRecord,
  getDefaultBookingConfirmation,
  getInitialClientBookings,
} from './vakilService';

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const initial = getInitialClientBookings();
  const [upcomingBookings, setUpcomingBookings] = useState(initial.upcoming);
  const [pastBookings] = useState(initial.past);
  const [latestConfirmation, setLatestConfirmation] = useState(
    getDefaultBookingConfirmation()
  );

  const addBooking = ({ lawyer, date, time, summary }) => {
    const record = createBookingRecord({ lawyer, date, time, summary });
    setLatestConfirmation(record);
    setUpcomingBookings((prev) => [record, ...prev]);
    return record;
  };

  const cancelBooking = (bookingId) => {
    setUpcomingBookings((prev) => prev.filter((b) => b.id !== bookingId));
  };

  const rescheduleBooking = (bookingId, newDateTimeDisplay) => {
    setUpcomingBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              dateTimeDisplay: newDateTimeDisplay,
              fullDateTimeDisplay: `${newDateTimeDisplay} IST`,
            }
          : b
      )
    );
  };

  return (
    <BookingContext.Provider
      value={{
        upcomingBookings,
        pastBookings,
        latestConfirmation,
        addBooking,
        cancelBooking,
        rescheduleBooking,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBookings() {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error('useBookings must be used within a BookingProvider');
  }
  return ctx;
}
