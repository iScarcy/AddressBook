import api from '../../config/axiosConfig.js'
import { type Contact } from "@/features/contacts/types/contact";
export const getContacts = async () => {

    return  api
        .get<Contact[]>("/contacts")
        .then((res) =>{
            return res.data;
        })
        .catch((err) => {
            throw new Error("Qualcosa è andato storo", err) 
        });

} ;