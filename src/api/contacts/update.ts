import axios from "axios";
import api from "../../config/axiosConfig";
import type { ContactFormValues } from "@/features/contacts/schemas/contact-schema";

export type UpdateContactResponse = {
  id: string;
  warning?: string;
};

export async function updateContact(
  id: string,
  values: ContactFormValues
): Promise<UpdateContactResponse> {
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
    const response = await api.patch<{ id: string }>(`/contacts/${id}`, payload);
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
          "Contatto modificato, ma non è stato possibile pubblicare tutti i messaggi degli eventi.",
      };
    }
    throw error;
  }
}
