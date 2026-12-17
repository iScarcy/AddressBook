import { ContactsTable } from
  "@/features/contacts/components/contacts-table";

import { useDispatch, useSelector } from "react-redux";
import { getContactsAsync } from "../store/contactsSlice";  
import { useEffect } from "react";

import type { RootState, AppDispatch } from "../store/store";

export default function ContactsPage() {
  
   const dispatch = useDispatch<AppDispatch>();

    const { contacts, status, error } = useSelector(
        (state: RootState) => state.contacts
    );

    useEffect(() => {
        dispatch(getContactsAsync());
    }, [dispatch]);

    if (status === "loading") return <p>Caricamento...</p>;
    if (status === "failed") return <p>{error}</p>;
    console.log(contacts);
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">
        Rubrica contatti
      </h1>

      <ContactsTable contacts={contacts} />
    </div>
  );
}