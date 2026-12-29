import {
  flexRender,
  useTable,
  
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { columns } from "./contacts-columns";
import { features } from "./contacts-columns";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Pencil, Plus, Trash2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ContactDialog, type ContactDialogMode } from "./contact-dialog";
import type { Contact } from "../types/contact";
import {
  createContactAsync,
  resetContactCreationState,
  updateContactAsync,
  deleteContactAsync,
  dismissCreateFeedback,
  dismissUpdateFeedback,
  dismissDeleteFeedback,
} from "@/store/contactsSlice";
import type { AppDispatch, RootState } from "@/store/store";
import type { ContactFormValues } from "../schemas/contact-schema";
import { Alert, AlertClose, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CircleCheck, CircleX, TriangleAlert } from "lucide-react";

export const ContactsTable = ({ contacts }: { contacts: Contact[] }) => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    createStatus,
    createError,
    createWarning,
    updateStatus,
    updateError,
    updateWarning,
    deleteStatus,
    deleteError,
  } = useSelector(
    (state: RootState) => state.contacts
  );
  const [globalFilter, setGlobalFilter] = useState("");

  const [selectedContact, setSelectedContact] =
  useState<Contact | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<ContactDialogMode>("create");
  const [contactToDelete, setContactToDelete] = useState<Contact | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const openDialog = (mode: ContactDialogMode, contact: Contact | null) => {
    if (mode === "create") {
      dispatch(resetContactCreationState());
    }
    setSelectedContact(contact);
    setDialogMode(mode);
    setDialogOpen(true);
  };

  const handleCreateContact = async (values: ContactFormValues) => {
    const result = await dispatch(createContactAsync(values));
    if (createContactAsync.fulfilled.match(result)) {
      setDialogOpen(false);
    }
  };

  const handleUpdateContact = async (values: ContactFormValues) => {
    if (!selectedContact) return;
    const result = await dispatch(updateContactAsync({ id: selectedContact.id, values }));
    if (updateContactAsync.fulfilled.match(result)) {
      setDialogOpen(false);
    }
  };

  const handleDeleteContact = async () => {
    if (!contactToDelete) return;
    const result = await dispatch(deleteContactAsync(contactToDelete.id));
    if (deleteContactAsync.fulfilled.match(result)) {
      setDeleteDialogOpen(false);
      setContactToDelete(null);
    }
  };

  const table = useTable({
    features,
    data: contacts,
    columns,
    initialState:{
      pagination: {
        pageIndex: 0,
        pageSize: 10,
      }
    },
    state: {
      globalFilter
    },
  
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: "includesString",
  });

  return (
      <div className="space-y-4">
        {createStatus === "succeeded" && (
          <Alert variant="success" className="pr-10">
            <CircleCheck className="h-4 w-4" />
            <AlertTitle>Contatto creato</AlertTitle>
            <AlertDescription>
              {createWarning ?? "Il nuovo contatto è stato salvato correttamente."}
            </AlertDescription>
            <AlertClose onClick={() => dispatch(dismissCreateFeedback())}>
              <X className="h-4 w-4" />
            </AlertClose>
          </Alert>
        )}
        {createStatus === "failed" && (
          <Alert variant="destructive" className="pr-10">
            <CircleX className="h-4 w-4" />
            <AlertTitle>Creazione non riuscita</AlertTitle>
            <AlertDescription>{createError}</AlertDescription>
            <AlertClose onClick={() => dispatch(dismissCreateFeedback())}>
              <X className="h-4 w-4" />
            </AlertClose>
          </Alert>
        )}
        {updateStatus === "succeeded" && (
          <Alert variant={updateWarning ? "default" : "success"} className="pr-10">
            {updateWarning ? <TriangleAlert className="h-4 w-4" /> : <CircleCheck className="h-4 w-4" />}
            <AlertTitle>Contatto aggiornato</AlertTitle>
            <AlertDescription>{updateWarning ?? "Le modifiche sono state salvate correttamente."}</AlertDescription>
            <AlertClose onClick={() => dispatch(dismissUpdateFeedback())}>
              <X className="h-4 w-4" />
            </AlertClose>
          </Alert>
        )}
        {updateStatus === "failed" && (
          <Alert variant="destructive" className="pr-10">
            <CircleX className="h-4 w-4" />
            <AlertTitle>Modifica non riuscita</AlertTitle>
            <AlertDescription>{updateError}</AlertDescription>
            <AlertClose onClick={() => dispatch(dismissUpdateFeedback())}>
              <X className="h-4 w-4" />
            </AlertClose>
          </Alert>
        )}
        {deleteStatus === "succeeded" && (
          <Alert variant="success" className="pr-10">
            <CircleCheck className="h-4 w-4" />
            <AlertTitle>Contatto eliminato</AlertTitle>
            <AlertDescription>Il contatto è stato eliminato correttamente.</AlertDescription>
            <AlertClose onClick={() => dispatch(dismissDeleteFeedback())}>
              <X className="h-4 w-4" />
            </AlertClose>
          </Alert>
        )}
        {deleteStatus === "failed" && (
          <Alert variant="destructive" className="pr-10">
            <CircleX className="h-4 w-4" />
            <AlertTitle>Eliminazione non riuscita</AlertTitle>
            <AlertDescription>{deleteError}</AlertDescription>
            <AlertClose onClick={() => dispatch(dismissDeleteFeedback())}>
              <X className="h-4 w-4" />
            </AlertClose>
          </Alert>
        )}
        {/* Ricerca */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Input
            placeholder="Cerca un contatto..."
            value={globalFilter}
            onChange={(event) => setGlobalFilter(event.target.value)}
            className="max-w-sm bg-card"
          />
          <Button onClick={() => openDialog("create", null)}>
            <Plus aria-hidden="true" />
            Nuovo contatto
          </Button>
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                </TableHead>
              ))}
              <TableHead className="w-[144px]">
                Azioni
              </TableHead>
            </TableRow>
          ))}
        </TableHeader>

    <TableBody>
        {table.getRowModel().rows.length > 0 ? (
          table.getRowModel().rows.map((row) => (
            <TableRow
              key={row.id}
              className="h-16 transition-colors hover:bg-accent/40"
            >
              {row.getVisibleCells().map((cell) => (
                <TableCell
                  key={cell.id}
                  className="px-5 py-4 text-base align-middle"
                >
                  {flexRender(
                    cell.column.columnDef.cell,
                    cell.getContext()
                  )}
                </TableCell>
              ))}

              <TableCell className="px-5 py-4 text-center align-middle">
                <div className="flex justify-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Modifica ${row.original.nome} ${row.original.cognome}`}
                    onClick={() => openDialog("edit", row.original)}
                  >
                    <Pencil className="h-5 w-5 text-muted-foreground" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    aria-label={`Elimina ${row.original.nome} ${row.original.cognome}`}
                    onClick={() => {
                      setContactToDelete(row.original);
                      setDeleteDialogOpen(true);
                    }}
                  >
                    <Trash2 className="h-5 w-5" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell
              colSpan={columns.length + 1}
              className="h-32 text-center text-base text-muted-foreground"
            >
              Nessun contatto trovato.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
      </Table>
      </div>
      <div className="flex items-center justify-between py-4">
        <div className="text-sm text-muted-foreground">
          Pagina {table.state.pagination.pageIndex + 1}
          {" "}di{" "}
          {table.getPageCount()}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            Righe per pagina
          </span>

          <select
            className="h-9 rounded-md border bg-background px-2 text-sm"
            value={table.state.pagination.pageSize}
            onChange={(event) =>
              table.setPageSize(Number(event.target.value))
            }
          >
            {[5, 10, 20, 50].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div> 

        <div className="flex items-center gap-2">

          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Precedente
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Successiva
          </Button>

        </div>
      </div>
      <ContactDialog
          open={dialogOpen}
          contact={selectedContact}
          mode={dialogMode}
          onOpenChange={setDialogOpen}
          onSubmit={dialogMode === "create" ? handleCreateContact : handleUpdateContact}
          isSubmitting={
            dialogMode === "create"
              ? createStatus === "loading"
              : updateStatus === "loading"
          }
          submitError={dialogMode === "create" ? createError : updateError}
        />
      <AlertDialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          setDeleteDialogOpen(open);
          if (!open) setContactToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Conferma eliminazione</AlertDialogTitle>
            <AlertDialogDescription>
              Vuoi eliminare{" "}
              <span className="font-medium text-foreground">
                {contactToDelete
                  ? `${contactToDelete.nome} ${contactToDelete.cognome}`
                  : "questo contatto"}
              </span>
              ?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annulla</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleteStatus === "loading"}
              onClick={handleDeleteContact}
            >
              {deleteStatus === "loading" ? "Eliminazione..." : "Elimina"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}