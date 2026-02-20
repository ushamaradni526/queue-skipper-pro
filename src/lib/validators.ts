import { z } from 'zod';

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;

export const loginSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const signupSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Invalid email address').max(255),
  mobile: z.string().trim().min(10, 'Mobile number must be at least 10 digits').max(15).optional().or(z.literal('')),
  password: z.string().regex(passwordRegex, 'Password must have 8+ chars, uppercase, lowercase, number, and special character'),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
});

export const resetPasswordSchema = z.object({
  password: z.string().regex(passwordRegex, 'Password must have 8+ chars, uppercase, lowercase, number, and special character'),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export const menuItemSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(100),
  price: z.coerce.number().min(0.01, 'Price must be greater than 0'),
  availability: z.boolean(),
  image_url: z.string().url('Must be a valid URL').optional().or(z.literal('')),
});

export type LoginForm = z.infer<typeof loginSchema>;
export type SignupForm = z.infer<typeof signupSchema>;
export type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordForm = z.infer<typeof resetPasswordSchema>;
export type MenuItemForm = z.infer<typeof menuItemSchema>;
