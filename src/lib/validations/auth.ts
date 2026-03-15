import { z } from "zod";

const passwordSchema = z.string().min(1, "Password is required");

const emailSchema = z
  .string()
  .email("Please enter a valid email address")
  .toLowerCase()
  .trim();

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

const baseSignupSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: z.string(),
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
});

export const studentSignupSchema = baseSignupSchema
  .extend({
    instituteId: z.string().optional(),
    instituteName: z.string().optional(),
    degree: z.string().optional(),
    yearOfStudy: z.string().optional(),
    department: z.string().optional(),
    topicIds: z.array(z.string()).optional(),
    topicNames: z.array(z.string()).optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const researcherSignupSchema = baseSignupSchema
  .extend({
    institution: z.string().optional(),
    department: z.string().optional(),
    title: z
      .enum([
        "Professor",
        "Associate Professor",
        "Assistant Professor",
        "Postdoctoral Researcher",
        "Research Scientist",
        "Other",
      ])
      .optional(),
    orcidId: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const instituteSignupSchema = baseSignupSchema
  .extend({
    institutionName: z.string().min(2, "Institution name is required"),
    institutionType: z
      .enum([
        "University",
        "Research Institute",
        "Government Lab",
        "Private Company",
        "Non-Profit",
        "Other",
      ])
      .optional(),
    country: z.string().optional(),
    website: z.string().url().optional().or(z.literal("")),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "Token is required"),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type StudentSignupInput = z.infer<typeof studentSignupSchema>;
export type ResearcherSignupInput = z.infer<typeof researcherSignupSchema>;
export type InstituteSignupInput = z.infer<typeof instituteSignupSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
