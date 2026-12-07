"use client";

import { createContext, useContext } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { AuthUserWithProfile } from "@/types/auth";
import type {
  PartnerRequest,
  PartnerTransaction,
} from "./partner-data";

export type PartnerState = {
  requests: PartnerRequest[];
  setRequests: Dispatch<SetStateAction<PartnerRequest[]>>;
  transactions: PartnerTransaction[];
  setTransactions: Dispatch<SetStateAction<PartnerTransaction[]>>;
  account?: AuthUserWithProfile;
  setAccount?: Dispatch<SetStateAction<AuthUserWithProfile | undefined>>;
};

export const PartnerStateContext = createContext<PartnerState | null>(null);

export function usePartnerState() {
  const state = useContext(PartnerStateContext);
  if (!state) {
    throw new Error("usePartnerState must be used within PartnerDashboard.");
  }
  return state;
}
