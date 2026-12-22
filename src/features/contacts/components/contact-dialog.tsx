
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";

import type { Contact } from "../types/contact";
import { formatDate } from "@/lib/date-utils";

/*
type ContactDialogProps = {
  open: boolean;
  contact: Contact | null;
  mode: "view" | "edit";
  onOpenChange: (open: boolean) => void;
};
*/
type ContactDialogProps = {
  open: boolean;
  contact: Contact | null;
  onOpenChange: (open: boolean) => void;
};

export function ContactDialog({
  open,
  contact,
  onOpenChange,
}: ContactDialogProps) {
  if (!contact) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>
            Dettaglio contatto
          </DialogTitle>

          <DialogDescription>
            Informazioni complete del contatto selezionato.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 py-4">
          <div>
            <p className="text-sm text-muted-foreground">
              Nome
            </p>
            <p className="font-medium">
              {contact.nome}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Cognome
            </p>
            <p className="font-medium">
              {contact.cognome}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Città
            </p>
            <p className="font-medium">
              {contact.luogoNascita}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Data di nascita
            </p>
            <p className="font-medium">
              {formatDate(contact.dataNascita)}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">
                Sesso
            </p>
            <p className="font-medium">
                {contact.sesso}
            </p>
          </div>
           <div>
            <p className="text-sm text-muted-foreground">
                Data Onomastico
            </p>
            <p className="font-medium">
                {formatDate(contact.dataOnomastico)}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">
              Email
            </p>
            <p className="font-medium">
              {contact.email}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Telefono
            </p>
            <p className="font-medium">
              {contact.cell}
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Chiudi
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
