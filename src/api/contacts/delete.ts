import api from "../../config/axiosConfig";

export async function deleteContact(id: string): Promise<void> {
  await api.delete(`/contacts/${id}`);
}
