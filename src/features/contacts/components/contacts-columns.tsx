 
import type { Contact } from "../types/contact";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { formatDate } from "@/lib/date-utils";

import {
  type ColumnDef,
  columnFilteringFeature,
  columnVisibilityFeature,
  createSortedRowModel,
 
  rowSortingFeature,
  tableFeatures,
  globalFilteringFeature,
  createFilteredRowModel,
  filterFn_includesString,
  
   rowPaginationFeature,
  createPaginatedRowModel
} from "@tanstack/react-table";

export const features = tableFeatures({
  columnFilteringFeature,
  columnVisibilityFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  globalFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
   filterFns: {
    includesString: filterFn_includesString,
  },
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),

});

export type ContactsFeatures = typeof features;

export const columns: ColumnDef<ContactsFeatures, Contact>[] = [
  {
    id: "contatto",
    accessorFn: (contact) =>
      `${contact.nome} ${contact.cognome}`,
    header: ({ column }) => (
      <button
        className="flex items-center gap-2"
        onClick={column.getToggleSortingHandler()}
      >
        Contatto
        {column.getIsSorted() === "asc" ? (
          <ArrowUp className="h-4 w-4" />
        ) : column.getIsSorted() === "desc" ? (
          <ArrowDown className="h-4 w-4" />
        ) : (
          <ArrowUpDown className="h-4 w-4 opacity-50" />
        )}
      </button>
    ),
    cell: ({ row }) => {
      const contact = row.original;
      const initials =
        `${contact.nome[0] ?? ""}${contact.cognome[0] ?? ""}`;

      return (
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
            {initials.toUpperCase()}
          </div>

          <span className="font-medium">
            {contact.nome} {contact.cognome}
          </span>
        </div>
      );
    },
  },
  {
    id: "nascitaLuogo",
    accessorFn: (contact) =>
      `${contact.dataNascita} ${contact.luogoNascita}`,
    header: "Nascita & Luogo",
    cell: ({ row }) => {
      const contact = row.original;

      return (
        <div className="flex flex-col gap-1">
          <span className="font-medium">
            {formatDate(contact.dataNascita)}
          </span>
          <span className="text-sm text-muted-foreground">
            {contact.luogoNascita || "—"}
          </span>
        </div>
      );
    },
  },
  {
    id: "recapiti",
    accessorFn: (contact) =>
      `${contact.email} ${contact.cell}`,
    header: "Recapiti",
    cell: ({ row }) => {
      const contact = row.original;

      return (
        <div className="flex flex-col gap-1">
          {contact.email && (
            <span>{contact.email}</span>
          )}

          {contact.cell && (
            <span className="text-sm text-muted-foreground">
              {contact.cell}
            </span>
          )}

          {!contact.email && !contact.cell && (
            <span className="text-muted-foreground">—</span>
          )}
        </div>
      );
    },
  },
  {
    id: "onomastico",
    accessorFn: (contact) =>
      contact.dataOnomastico ?? "",
    header: "Onomastico",
    cell: ({ row }) => {
      const date = row.original.dataOnomastico;

      return date ? (
        <span>{formatDate(date)}</span>
      ) : (
        <span className="text-muted-foreground">—</span>
      );
    },
  },
];