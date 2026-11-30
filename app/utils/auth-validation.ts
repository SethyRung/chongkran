import { z } from "zod";

export const authEmailSchema = z
  .string()
  .trim()
  .min(1, "Enter your email address.")
  .pipe(z.email("Enter an email address like you@example.com."));
