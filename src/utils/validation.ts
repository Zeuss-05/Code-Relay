import { z } from 'zod';

export const agricultureRequestSchema = z.object({
  section: z.enum(['crop-health', 'pest', 'disease', 'weather', 'water-shortage']),
  crop: z.string().trim().min(2, 'Please select or enter a crop name.'),
  symptoms: z.string().trim().min(3, 'Please describe the symptoms or issue.'),
  description: z.string().trim().min(10, 'Please provide at least 10 characters of detail.'),
  location: z.string().trim().optional(),
});

export const healthcareRequestSchema = z.object({
  topic: z.string().trim().min(2, 'Please select a health topic.'),
  symptoms: z.string().trim().min(5, 'Please describe the general symptoms or question.'),
  duration: z.string().trim().min(1, 'Please mention how long this has been noticed.'),
  requestHumanFollowup: z.boolean(),
});

export const educationRequestSchema = z.object({
  enquiryType: z.enum(['scholarship', 'admission', 'learning-resource', 'career']),
  studentLevel: z.string().trim().min(2, 'Please select education level.'),
  description: z.string().trim().min(10, 'Please enter at least 10 characters for your enquiry.'),
});

export const escalationSchema = z.object({
  category: z.enum(['agriculture', 'healthcare', 'education', 'schemes', 'general']),
  reason: z.string().trim().min(3, 'Please select or enter an escalation reason.'),
  description: z.string().trim().min(10, 'Please explain your issue in at least 10 characters.'),
});

export const vaaniInputSchema = z.object({
  text: z.string().trim().min(1, 'Please enter a message or record audio.'),
});

export function getFirstZodError(error: z.ZodError): string {
  const first = error.issues[0];
  return first ? first.message : 'Please check the form fields.';
}
