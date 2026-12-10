"use client";

import { useCallback, useEffect, useState } from "react";
import { loadClientPaymentBooking } from "@/lib/payments/client-bookings";
import {
  PAYMENT_STORE_EVENT,
  readPaymentSimulation,
  type PaymentBooking,
  type PaymentCustomer,
  type PaymentSimulationStore,
} from "@/lib/payments/payment-simulation";

export function usePaymentBooking(
  bookingId: string,
  user: PaymentCustomer,
) {
  const [booking, setBooking] = useState<PaymentBooking | null>(null);
  const [store, setStore] = useState<PaymentSimulationStore | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    try {
      const [nextBooking, nextStore] = await Promise.all([
        loadClientPaymentBooking(bookingId, user),
        Promise.resolve(readPaymentSimulation()),
      ]);
      setBooking(nextBooking);
      setStore(nextStore);
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Data pesanan gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, [bookingId, user]);

  useEffect(() => {
    const loadTimer = window.setTimeout(() => void reload(), 0);
    window.addEventListener(PAYMENT_STORE_EVENT, reload);
    window.addEventListener("storage", reload);
    return () => {
      window.clearTimeout(loadTimer);
      window.removeEventListener(PAYMENT_STORE_EVENT, reload);
      window.removeEventListener("storage", reload);
    };
  }, [reload]);

  return {
    booking,
    store,
    setStore,
    loading,
    error,
    reload,
  };
}
