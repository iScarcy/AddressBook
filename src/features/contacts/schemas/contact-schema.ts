
import { z } from "zod";

export const contactSchema = z.object({
  nome: z.string().trim().min(1, "Il nome è obbligatorio"),
  cognome: z.string().trim().min(1, "Il cognome è obbligatorio"),
  dataNascita: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "La data di nascita è obbligatoria"),
  luogoNascita: z.string(),
  sesso: z.string(),
  dataOnomastico: z.string().optional(),
  email: z
    .string()
    .email("Inserisci un indirizzo email valido")
    .or(z.literal("")),
  cell: z.string(),
});

export type ContactFormValues = z.infer<typeof contactSchema>;
