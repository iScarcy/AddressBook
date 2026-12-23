import axios from "axios";

import api from "../../config/axiosConfig";
import type { ContactFormValues } from "@/features/contacts/schemas/contact-schema";

type CreateContactResponse = {
  id: string;
  warning?: string;
};

export async function createContact(
  values: ContactFormValues
): Promise<CreateContactResponse> {
  const payload = {
    nome: values.nome,
    cognome: values.cognome,
    dataNascita: values.dataNascita,
    luogoNascita: values.luogoNascita,
    email: values.email,
    sesso: values.sesso,
    cell: values.cell,
    dataOnomastico: values.dataOnomastico || null,
  };

  try {
    const response = await api.post<{ id: string }>("/contacts", payload);
    return response.data;
  } catch (error) {
    if (
      axios.isAxiosError<{ id?: unknown }>(error) &&
      error.response?.status === 502 &&
      typeof error.response.data?.id === "string"
    ) {
      return {
        id: error.response.data.id,
        warning:
          "Contatto creato, ma non è stato possibile pubblicare l'evento di compleanno.",
      };
    }

    throw error;
  }
}
