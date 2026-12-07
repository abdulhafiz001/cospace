import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters")
});

export const signupSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters"),
    email: z.string().trim().email("Please enter a valid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Please confirm your password")
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"]
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address")
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "Reset token is required"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Please confirm your password")
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"]
  });

export const onboardingStep1BaseSchema = z.object({
  city: z.string().default("Abuja"),
  primaryDistrict: z.string().min(2, "Please select your primary Abuja district"),
  preferredDistricts: z.array(z.string()).default([]),
  budgetMin: z.number().int().min(200000, "Minimum annual budget is ₦200,000"),
  budgetMax: z.number().int().min(300000, "Maximum annual budget must be at least ₦300,000"),
  moveInTimeline: z.enum(["IMMEDIATE", "WITHIN_1_MONTH", "WITHIN_3_MONTHS", "FLEXIBLE"])
});

export const onboardingStep1Schema = onboardingStep1BaseSchema.refine((data) => data.budgetMax >= data.budgetMin, {
  message: "Maximum budget cannot be less than minimum budget",
  path: ["budgetMax"]
});

export const onboardingStep2Schema = z.object({
  age: z.number().int().min(18, "Must be at least 18 years old").max(70).optional().nullable(),
  gender: z.enum(["MALE", "FEMALE", "NON_BINARY", "PREFER_NOT_TO_SAY"]),
  genderPreference: z.enum(["ANY", "MALE_ONLY", "FEMALE_ONLY", "SAME_GENDER"]).default("ANY"),
  religion: z.enum(["ISLAM", "CHRISTIANITY", "TRADITIONAL", "OTHER", "PREFER_NOT_TO_SAY"]).default("PREFER_NOT_TO_SAY"),
  religiousPreference: z.enum(["OPEN_TO_ALL", "SAME_FAITH_ONLY", "DO_NOT_MIND"]).default("OPEN_TO_ALL"),
  occupation: z.enum(["STUDENT", "NYSC", "NINE_TO_FIVE", "REMOTE", "SELF_EMPLOYED"]),
  occupationTitle: z.string().optional().nullable(),
  bio: z.string().max(500, "Bio should be under 500 characters").optional().nullable(),
  image: z.string().optional().nullable()
});

export const onboardingStep3Schema = z.object({
  cleanliness: z.number().int().min(1).max(5).default(4),
  sleepSchedule: z.enum(["EARLY_BIRD", "BALANCED", "NIGHT_OWL"]).default("BALANCED"),
  workFromHomeDays: z.number().int().min(0).max(5).default(2),
  guestPolicy: z.enum(["NO_GUESTS", "OCCASIONAL", "FREQUENT", "OVERNIGHT_OK"]).default("OCCASIONAL"),
  smokingHabit: z.enum(["NON_SMOKER", "OUTSIDE_ONLY", "REGULAR"]).default("NON_SMOKER"),
  acceptsSmokers: z.boolean().default(false),
  drinkingHabit: z.enum(["NEVER", "SOCIAL", "REGULAR"]).default("SOCIAL"),
  noiseTolerance: z.number().int().min(1).max(5).default(3),
  hasPets: z.boolean().default(false),
  acceptsPets: z.boolean().default(true),
  hobbies: z.array(z.string()).default([])
});

export const onboardingStep4Schema = z.object({
  idType: z.string().optional(),
  idNumber: z.string().optional(),
  documentUrl: z.string().optional().nullable()
});

export const fullOnboardingSchema = onboardingStep1BaseSchema
  .merge(onboardingStep2Schema)
  .merge(onboardingStep3Schema)
  .merge(onboardingStep4Schema)
  .refine((data) => data.budgetMax >= data.budgetMin, {
    message: "Maximum budget cannot be less than minimum budget",
    path: ["budgetMax"]
  });

export const meetupProposalSchema = z.object({
  conversationId: z.string().min(1, "Conversation ID is required"),
  locationName: z.string().min(3, "Please provide a safe public landmark or venue name"),
  district: z.string().min(2, "Please select the district"),
  address: z.string().optional().nullable(),
  scheduledAt: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "Invalid date/time"
  }),
  notes: z.string().max(300, "Notes must be under 300 characters").optional().nullable()
});

export const agreementSchema = z.object({
  partnerId: z.string().min(1, "Partner flatmate is required"),
  propertyTitle: z.string().min(5, "Property title is required (e.g. 2-Bedroom Serviced Flat)"),
  district: z.string().min(2, "District is required"),
  propertyAddress: z.string().optional().nullable(),
  annualRentTotal: z.number().int().min(500000, "Annual rent must be at least ₦500,000"),
  splitMode: z.enum(["FIFTY_FIFTY", "SIXTY_FORTY", "CUSTOM"]).default("FIFTY_FIFTY"),
  creatorSharePct: z.number().int().min(10).max(90).default(50),
  partnerSharePct: z.number().int().min(10).max(90).default(50),
  powerRule: z.string().min(5, "Please define electricity/generator sharing rules"),
  securityRule: z.string().min(5, "Please define security/service charge rules"),
  wasteRule: z.string().min(5, "Please define waste/water disposal rules"),
  quietHours: z.string().default("10:00 PM - 6:00 AM"),
  guestRule: z.string().default("Occasional guests with prior notice"),
  cleaningRule: z.string().default("Weekly rotating common-area schedule")
}).refine((data) => data.creatorSharePct + data.partnerSharePct === 100, {
  message: "Split percentages must sum to 100%",
  path: ["partnerSharePct"]
});
