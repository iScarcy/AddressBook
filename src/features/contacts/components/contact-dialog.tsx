
import { useEffect } from "react";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import type { Contact } from "../types/contact";
import { formatDate } from "@/lib/date-utils";
import {
  contactSchema,
  type ContactFormValues,
} from "../schemas/contact-schema";

export type ContactDialogMode = "view" | "create" | "edit";

type ContactDialogProps = {
  open: boolean;
  contact: Contact | null;
  mode: ContactDialogMode;
  onOpenChange: (open: boolean) => void;
  onSubmit?: (values: ContactFormValues) => void | Promise<void>;
  isSubmitting?: boolean;
  submitError?: string | null;
};

const emptyContact: ContactFormValues = {
  nome: "",
  cognome: "",
  dataNascita: "",
  luogoNascita: "",
  sesso: "",
  dataOnomastico: "",
  email: "",
  cell: "",
};

function getFormValues(contact: Contact | null): ContactFormValues {
  if (!contact) return emptyContact;

  return {
    nome: contact.nome,
    cognome: contact.cognome,
    dataNascita: contact.dataNascita.slice(0, 10),
    luogoNascita: contact.luogoNascita,
    sesso: contact.sesso,
    dataOnomastico: contact.dataOnomastico?.slice(0, 10) ?? "",
    email: contact.email,
    cell: contact.cell,
  };
}

export function ContactDialog({
  open,
  contact,
  mode,
  onOpenChange,
  onSubmit,
  isSubmitting = false,
  submitError,
}: ContactDialogProps) {
  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: getFormValues(contact),
  });
  const isReadOnly = mode === "view";

  useEffect(() => {
    if (open) {
      form.reset(getFormValues(contact));
    }
  }, [contact, form, open]);

  if (mode !== "create" && !contact) return null;

  const handleSubmit = (values: ContactFormValues) => {
    onSubmit?.(values);
  };

  const title =
    mode === "create"
      ? "Nuovo contatto"
      : mode === "edit"
        ? "Modifica contatto"
        : "Dettaglio contatto";
  const description =
    mode === "create"
      ? "Inserisci le informazioni del nuovo contatto."
      : mode === "edit"
        ? "Modifica le informazioni del contatto."
        : "Informazioni complete del contatto selezionato.";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {isReadOnly && contact ? (
          <>
            <div className="grid grid-cols-2 gap-4 py-4">
              <DetailItem label="Nome" value={contact.nome} />
              <DetailItem label="Cognome" value={contact.cognome} />
              <DetailItem label="Città" value={contact.luogoNascita} />
              <DetailItem
                label="Data di nascita"
                value={formatDate(contact.dataNascita)}
              />
              <DetailItem
                label="Sesso"
                value={
                  contact.sesso === "M"
                    ? "Maschio"
                    : contact.sesso === "F"
                      ? "Femmina"
                      : contact.sesso
                }
              />
              <DetailItem
                label="Data onomastico"
                value={formatDate(contact.dataOnomastico)}
              />
              <DetailItem label="Email" value={contact.email} />
              <DetailItem label="Telefono" value={contact.cell} />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Chiudi
              </Button>
            </DialogFooter>
          </>
        ) : (
          <form
            className="space-y-4"
            noValidate
            onSubmit={form.handleSubmit(handleSubmit)}
          >
            <div className="grid grid-cols-1 gap-4 py-2 sm:grid-cols-2">
              <FormField
                id="nome"
                label="Nome"
                required
                error={form.formState.errors.nome?.message}
                registration={form.register("nome")}
              />
              <FormField
                id="cognome"
                label="Cognome"
                required
                error={form.formState.errors.cognome?.message}
                registration={form.register("cognome")}
              />
              <FormField
                id="dataNascita"
                label="Data di nascita"
                type="date"
                required
                error={form.formState.errors.dataNascita?.message}
                registration={form.register("dataNascita")}
              />
              <FormField
                id="luogoNascita"
                label="Città"
                error={form.formState.errors.luogoNascita?.message}
                registration={form.register("luogoNascita")}
              />
              <FormSelect
                id="sesso"
                label="Sesso"
                error={form.formState.errors.sesso?.message}
                registration={form.register("sesso")}
                options={[
                  { value: "", label: "Seleziona il sesso" },
                  { value: "M", label: "Maschio" },
                  { value: "F", label: "Femmina" },
                ]}
              />
              <FormField
                id="dataOnomastico"
                label="Data onomastico"
                type="date"
                disabled={mode === "create"}
                error={form.formState.errors.dataOnomastico?.message}
                registration={form.register("dataOnomastico")}
              />
              <FormField
                id="email"
                label="Email"
                type="email"
                error={form.formState.errors.email?.message}
                registration={form.register("email")}
              />
              <FormField
                id="cell"
                label="Telefono"
                type="tel"
                error={form.formState.errors.cell?.message}
                registration={form.register("cell")}
              />
            </div>

            {!onSubmit && (
              <p className="text-sm text-muted-foreground" role="status">
                Il salvataggio non è ancora collegato: i dati non verranno salvati.
              </p>
            )}
            {submitError && (
              <p className="text-sm text-destructive" role="alert">
                {submitError}
              </p>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Annulla
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? "Creazione in corso..."
                  : mode === "create"
                    ? "Crea contatto"
                    : "Salva modifiche"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="font-medium">{value || "—"}</p>
    </div>
  );
}

type FormFieldProps = {
  id: string;
  label: string;
  type?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  registration: UseFormRegisterReturn;
};

function FormField({
  id,
  label,
  type = "text",
  required = false,
  disabled = false,
  error,
  registration,
}: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium" htmlFor={id}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      <Input
        id={id}
        type={type}
        required={required}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...registration}
      />
      {error && (
        <p className="text-sm text-destructive" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

type FormSelectProps = {
  id: string;
  label: string;
  error?: string;
  registration: UseFormRegisterReturn;
  options: { value: string; label: string }[];
};

function FormSelect({
  id,
  label,
  error,
  registration,
  options,
}: FormSelectProps) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        className="h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...registration}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p className="text-sm text-destructive" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}
