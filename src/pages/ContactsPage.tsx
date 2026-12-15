import { ContactsTable } from
  "@/features/contacts/components/contacts-table";

export default function ContactsPage() {
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">
        Rubrica contatti
      </h1>

      <ContactsTable />
    </div>
  );
}