
import { z } from "zod";

export const contactSchema = z.object({
  nome: z.string().min(2, "Inserisci almeno 2 caratteri"),
  cognome: z.string().min(2, "Inserisci almeno 2 caratteri"),
  email: z.string().email("Inserisci un indirizzo email valido"),
  dataNascita: z.string().min(1, "La data di nascita è obbligatoria"),
});

export type ContactFormValues = z.infer<typeof contactSchema>;
