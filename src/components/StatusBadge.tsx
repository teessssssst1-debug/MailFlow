import { Badge } from "@/components/ui/badge";
import type { EmailStatus } from "@/types/email";

const STATUS_CONFIG: Record<
  EmailStatus,
  { label: string; variant: "warning" | "success" | "destructive" | "secondary" }
> = {
  Queued: { label: "Queued", variant: "warning" },
  Sent: { label: "Sent", variant: "warning" },
  Delivered: { label: "Delivered", variant: "success" },
  Opened: { label: "Opened", variant: "success" },
  Clicked: { label: "Clicked", variant: "success" },
  Bounced: { label: "Bounced", variant: "destructive" },
};

interface StatusBadgeProps {
  status: EmailStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
