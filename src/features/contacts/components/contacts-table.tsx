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
import { features } from "./contacts-columns"
import { useState } from "react";
import { Eye } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ContactDialog } from "./contact-dialog";
import type { Contact } from "../types/contact";

export const ContactsTable = ({ contacts }: { contacts: Contact[] }) => {
  const [globalFilter, setGlobalFilter] = useState("");

  const [selectedContact, setSelectedContact] =
  useState<Contact | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);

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
          onOpenChange={setDialogOpen}
        />
    </div>
  );
}