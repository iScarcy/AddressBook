import {
  flexRender,
  useTable 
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
import { contacts } from "../types/contact";
import { columns } from "./contacts-columns";
import { features } from "./contacts-columns"
import { useState } from "react";
import { Eye } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ContactDialog } from "./contact-dialog";
import type { Contact } from "../types/contact";

export function ContactsTable() {
  const [globalFilter, setGlobalFilter] = useState("");

  const [selectedContact, setSelectedContact] =
  useState<Contact | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);

  const table = useTable({
    features,
    data: contacts,
    columns,
     state: {
      globalFilter,
    },

    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: "includesString",
  });

  return (
    <div className="rounded-md border">
      <div className="flex items-center py-4">
        <Input
          placeholder="Cerca un contatto..."
          value={globalFilter}
          onChange={(event) => setGlobalFilter(event.target.value)}
          className="max-w-sm"
        />
      </div>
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
              <TableHead className="w-[80px]">
                Azioni
              </TableHead>
            </TableRow>
          ))}
        </TableHeader>

       <TableBody>
          {table.getRowModel().rows.length > 0 ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(
                      cell.column.columnDef.cell,
                      cell.getContext()
                    )}
                  </TableCell>
                ))}
                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setSelectedContact(row.original);
                      setDialogOpen(true);
                    }}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="h-24 text-center"
              >
                Nessun contatto trovato.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <ContactDialog
          open={dialogOpen}
          contact={selectedContact}
          onOpenChange={setDialogOpen}
        />
    </div>
  );
}