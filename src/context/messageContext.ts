import { createContext } from "react";
import type { EmailMessage } from "../types/email";

export interface MessageContextValue {
  messages: EmailMessage[];
  addMessage: (message: EmailMessage) => void;
}

export const MessageContext = createContext<MessageContextValue | null>(null);
