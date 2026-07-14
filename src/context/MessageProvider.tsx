import { useCallback, useMemo, useState, type ReactNode } from "react";
import initialMessages from "@/fixtures/messages.json";
import { emailMessageSchema } from "@/lib/schemas";
import type { EmailMessage } from "@/types/email";
import { MessageContext } from "./messageContext";

const parsedMessages = emailMessageSchema.array().parse(initialMessages);

export function MessageProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<EmailMessage[]>(parsedMessages);
  const addMessage = useCallback((message: EmailMessage) => {
    setMessages((prev) => [message, ...prev]);
  }, []);
  const value = useMemo(() => ({ messages, addMessage }), [messages, addMessage],);
  return (
    <MessageContext.Provider value={value}>{children}</MessageContext.Provider>
  );
}
