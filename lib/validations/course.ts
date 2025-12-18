import { z } from "zod";

export const createCourseSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(100, "Title must be less than 100 characters"),
  description: z
    .string()
    .max(500, "Description must be less than 500 characters")
    .optional(),
});

export const updateCourseSchema = z.object({
  id: z.string().uuid(),
  title: z
    .string()
    .min(1, "Title is required")
    .max(100, "Title must be less than 100 characters")
    .optional(),
  description: z
    .string()
    .max(500, "Description must be less than 500 characters")
    .optional()
    .nullable(),
  isPublished: z.boolean().optional(),
});

export const courseSettingsSchema = z.object({
  courseId: z.string().uuid(),
  aiModel: z.enum([
    "claude-3-5-sonnet-20241022",
    "claude-3-opus-20240229",
    "gpt-4o",
    "gpt-4o-mini",
  ]).optional(),
  aiProvider: z.enum(["anthropic", "openai"]).optional(),
  temperature: z.number().min(0).max(2).optional(),
  systemPrompt: z.string().max(2000).optional().nullable(),
  welcomeMessage: z.string().max(500).optional(),
  widgetPrimaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  widgetPosition: z.enum(["bottom-right", "bottom-left"]).optional(),
  allowedDomains: z.array(z.string()).optional(),
});

export type CreateCourseInput = z.infer<typeof createCourseSchema>;
export type UpdateCourseInput = z.infer<typeof updateCourseSchema>;
export type CourseSettingsInput = z.infer<typeof courseSettingsSchema>;
