import { z } from "zod";
const required = z.string().trim().min(1, "Ce champ est obligatoire.");
export const email = z
  .string()
  .trim()
  .email("Saisissez une adresse e-mail valide.")
  .max(254);
export const contact = z.object({
  name: required.max(160),
  organisation: z.string().trim().max(200),
  email,
  phone: z.string().trim().max(50),
  subject: required.max(250),
  message: required.max(10000),
});
export const newsletter = z.object({ email });
