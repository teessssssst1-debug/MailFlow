import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import templatesFixture from "@/fixtures/templates.json";
import { getMissingTemplateVariables, renderTemplate } from "@/lib/templates";
import { SAMPLE_DATA } from "@/lib/sampleData";
import {
  composeFormSchema,
  templateSchema,
  type ComposeFormValues,
} from "@/lib/schemas";
import type { EmailCategory, EmailMode } from "@/types/email";

const templates = templateSchema.array().parse(templatesFixture);

const DEFAULT_VALUES: ComposeFormValues = {
  mode: "single",
  category: "transactional",
  templateId: "",
  recipient: "",
  bulkRecipients: "",
  subject: "",
  body: "",
};

export function useComposeForm() {
  const form = useForm<ComposeFormValues>({
    resolver: zodResolver(composeFormSchema),
    defaultValues: DEFAULT_VALUES,
    mode: "onTouched",
  });

  const { watch, setValue, resetField, trigger } = form;
  const values = watch();

  useEffect(() => {
    void trigger(values.mode === "single" ? "recipient" : "bulkRecipients");
  }, [values.mode, trigger]);

  const filteredTemplates = useMemo(
    () => templates.filter((t) => t.category === values.category),
    [values.category],
  );

  const previewSubject = useMemo(
    () => renderTemplate(values.subject, SAMPLE_DATA),
    [values.subject],
  );
  const previewBody = useMemo(
    () => renderTemplate(values.body, SAMPLE_DATA),
    [values.body],
  );

  const missingVariables = useMemo(
    () => getMissingTemplateVariables(values.subject, values.body),
    [values.subject, values.body],
  );

  const setMode = (mode: EmailMode) => {
    setValue("mode", mode, { shouldDirty: true });
  };

  const setCategory = (category: EmailCategory) => {
    setValue("category", category, { shouldDirty: true });
    setValue("templateId", "", { shouldDirty: true });
    resetField("subject");
    resetField("body");
  };

  const applyTemplate = (templateId: string) => {
    const template = templates.find((t) => t.id === templateId);
    setValue("templateId", templateId, { shouldDirty: true });
    if (template) {
      setValue("subject", template.subject, { shouldDirty: true });
      setValue("body", template.body, { shouldDirty: true });
      setValue("category", template.category, { shouldDirty: true });
    }
  };

  return {
    form,
    values,
    filteredTemplates,
    previewSubject,
    previewBody,
    missingVariables,
    setMode,
    setCategory,
    applyTemplate,
  };
}
