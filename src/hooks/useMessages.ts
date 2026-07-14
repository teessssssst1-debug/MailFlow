import { useContext } from "react";
import { MessageContext } from "../context/messageContext";

export function useMessages() {
  const ctx = useContext(MessageContext);
  if (!ctx) {
    throw new Error("useMessages must be used within MessageProvider");
  }
  return ctx;
}
