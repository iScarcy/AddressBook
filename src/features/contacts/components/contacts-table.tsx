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
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";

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

export const ContactsTable = ({ contacts }: { contacts: Contact[] }) => {
  const [globalFilter, setGlobalFilter] = useState("");

  const [selectedContact, setSelectedContact] =
  useState<Contact | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<ContactDialogMode>("view");
  const [contactToDelete, setContactToDelete] = useState<Contact | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const openDialog = (mode: ContactDialogMode, contact: Contact | null) => {
    setSelectedContact(contact);
    setDialogMode(mode);
    setDialogOpen(true);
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
                    aria-label={`Visualizza ${row.original.nome} ${row.original.cognome}`}
                    onClick={() => openDialog("view", row.original)}
                  >
                    <Eye className="h-5 w-5 text-muted-foreground" />
                  </Button>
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
              ? La cancellazione non è ancora collegata e il contatto non verrà
              eliminato.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annulla</AlertDialogCancel>
            <AlertDialogAction variant="destructive">
              Elimina
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}