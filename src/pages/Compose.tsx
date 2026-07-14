import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, Eye, Send, Upload, Users } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useComposeForm } from "@/hooks/useComposeForm";
import { useMessages } from "@/hooks/useMessages";
import { buildMessageFromForm } from "@/lib/messages";
import {
  mergeUniqueEmails,
  parseCsvRecipients,
  splitRecipientText,
} from "@/lib/recipients";
import type { EmailCategory, EmailMode } from "@/types/email";

const PRIORITY_HINTS: Record<EmailCategory, string> = {
  transactional: "High priority — typically delivered within 30 seconds.",
  marketing: "Standard priority — delivery ETA ~2–5 minutes during peak hours.",
};

const Compose = () => {
  const navigate = useNavigate();
  const { addMessage } = useMessages();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [csvErrors, setCsvErrors] = useState<string[]>([]);
  const {
    form,
    values,
    filteredTemplates,
    previewSubject,
    previewBody,
    missingVariables,
    setMode,
    setCategory,
    applyTemplate,
  } = useComposeForm();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isValid, isSubmitting },
  } = form;

  const bulkPreviewCount = useMemo(() => {
    if (values.mode !== "bulk") return 0;
    return splitRecipientText(values.bulkRecipients).length;
  }, [values.mode, values.bulkRecipients]);

  const onSubmit = handleSubmit((data) => {
    const result = buildMessageFromForm(data);
    if ("error" in result) {
      toast.error(result.error);
      return;
    }
    addMessage(result);
    toast.success("Message queued for delivery");
    navigate("/activity");
  });

  const handleCsvUpload = async (file: File) => {
    const text = await file.text();
    const { valid, invalid } = parseCsvRecipients(text);
    setCsvErrors(invalid);

    if (valid.length === 0) {
      toast.error("No valid email addresses found in CSV.");
      return;
    }

    const current = splitRecipientText(values.bulkRecipients);
    const merged = mergeUniqueEmails(current, valid);
    setValue("bulkRecipients", merged.join("\n"), {
      shouldDirty: true,
      shouldValidate: true,
      shouldTouch: true,
    });

    toast.success(`Imported ${valid.length} recipient${valid.length === 1 ? "" : "s"} from CSV`);
    if (invalid.length > 0) {
      toast.warning(
        `${invalid.length} invalid row${invalid.length === 1 ? "" : "s"} skipped`,
      );
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Compose message</CardTitle>
          <CardDescription>
            Configure recipients, template, and content
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-6" onSubmit={onSubmit} noValidate>
            <div className="space-y-2">
              <Label>Send mode</Label>
              <ToggleGroup
                type="single"
                value={values.mode}
                onValueChange={(v) => v && setMode(v as EmailMode)}
                variant="outline"
                className="w-full"
                aria-label="Send mode"
              >
                <ToggleGroupItem value="single" className="flex-1 capitalize">
                  Single
                </ToggleGroupItem>
                <ToggleGroupItem value="bulk" className="flex-1 capitalize">
                  Bulk
                </ToggleGroupItem>
              </ToggleGroup>
            </div>

            <div className="space-y-2">
              <Label>Category</Label>
              <ToggleGroup
                type="single"
                value={values.category}
                onValueChange={(v) => v && setCategory(v as EmailCategory)}
                variant="outline"
                className="w-full"
                aria-label="Category"
              >
                <ToggleGroupItem
                  value="transactional"
                  className="flex-1 capitalize"
                >
                  Transactional
                </ToggleGroupItem>
                <ToggleGroupItem value="marketing" className="flex-1 capitalize">
                  Marketing
                </ToggleGroupItem>
              </ToggleGroup>
              <p className="text-xs text-muted-foreground">
                {PRIORITY_HINTS[values.category]}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="template">Template</Label>
              <Select
                value={values.templateId || undefined}
                onValueChange={applyTemplate}
              >
                <SelectTrigger id="template" className="w-full">
                  <SelectValue placeholder="Choose a template…" />
                </SelectTrigger>
                <SelectContent>
                  {filteredTemplates.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {values.mode === "single" ? (
              <div className="space-y-2">
                <Label htmlFor="recipient">To</Label>
                <Input
                  id="recipient"
                  type="email"
                  placeholder="recipient@example.com"
                  aria-invalid={!!errors.recipient}
                  aria-describedby={
                    errors.recipient ? "recipient-error" : undefined
                  }
                  {...register("recipient")}
                />
                {errors.recipient && (
                  <p
                    id="recipient-error"
                    className="text-sm text-destructive"
                    role="alert"
                  >
                    {errors.recipient.message}
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Label
                    htmlFor="bulk-recipients"
                    className="flex items-center gap-2"
                  >
                    <Users className="size-4" />
                    Recipients
                  </Label>
                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".csv,text/csv"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void handleCsvUpload(file);
                        e.target.value = "";
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload />
                      Import CSV
                    </Button>
                  </div>
                </div>
                <Textarea
                  id="bulk-recipients"
                  placeholder="One email per line, comma-separated, or import a CSV with an email column"
                  rows={4}
                  aria-invalid={!!errors.bulkRecipients}
                  aria-describedby={
                    errors.bulkRecipients ? "recipient-error" : undefined
                  }
                  {...register("bulkRecipients")}
                />
                {bulkPreviewCount > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {bulkPreviewCount} address{bulkPreviewCount === 1 ? "" : "es"}{" "}
                    entered
                  </p>
                )}
                {errors.bulkRecipients && (
                  <p
                    id="recipient-error"
                    className="text-sm text-destructive"
                    role="alert"
                  >
                    {errors.bulkRecipients.message}
                  </p>
                )}
                {csvErrors.length > 0 && (
                  <p className="text-xs text-destructive" role="status">
                    Skipped invalid: {csvErrors.join(", ")}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                type="text"
                placeholder="Email subject"
                aria-invalid={!!errors.subject}
                aria-describedby={errors.subject ? "subject-error" : undefined}
                {...register("subject")}
              />
              {errors.subject && (
                <p
                  id="subject-error"
                  className="text-sm text-destructive"
                  role="alert"
                >
                  {errors.subject.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="body">Body</Label>
              <Textarea
                id="body"
                placeholder="Message body — use {{name}} for variables"
                rows={8}
                className="font-mono text-sm"
                {...register("body")}
              />
            </div>

            {missingVariables.length > 0 && (
              <Alert variant="warning">
                <AlertTriangle />
                <AlertDescription>
                  Missing sample data for:{" "}
                  {missingVariables.map((v) => `{{${v}}}`).join(", ")}.
                  Variables will appear unreplaced in production sends.
                </AlertDescription>
              </Alert>
            )}

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={!isValid || isSubmitting}
            >
              <Send />
              Send message
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="size-4 text-primary" />
            Live preview
          </CardTitle>
          <CardDescription>Rendered with sample data</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col">
          <div className="mb-4 rounded-lg border bg-muted/30 p-4">
            <p className="font-semibold">
              {previewSubject.rendered || "(no subject)"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Preview only — not sent yet
            </p>
          </div>
          <div className="flex-1 rounded-lg border bg-muted/20 p-4">
            <pre className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-foreground/90">
              {previewBody.rendered || "(empty body)"}
            </pre>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Compose;
