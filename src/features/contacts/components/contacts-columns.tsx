 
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
    accessorKey: "nome",
    header: "Nome",
  },
    {
    accessorKey: "cognome",
    header: ({ column }) => (
      <button
        className="flex items-center gap-2"
        onClick={column.getToggleSortingHandler()}
      >
        Cognome

        {column.getIsSorted() === "asc" ? (
          <ArrowUp className="h-4 w-4" />
        ) : column.getIsSorted() === "desc" ? (
          <ArrowDown className="h-4 w-4" />
        ) : (
          <ArrowUpDown className="h-4 w-4 opacity-50" />
        )}
      </button>
    ),
  },
 {
  accessorKey: "dataNascita",
  header: ({ column }) => (
    <button
      className="flex items-center gap-2"
      onClick={column.getToggleSortingHandler()}
    >
      Data di nascita

      {column.getIsSorted() === "asc" ? (
        <ArrowUp className="h-4 w-4" />
      ) : column.getIsSorted() === "desc" ? (
        <ArrowDown className="h-4 w-4" />
      ) : (
        <ArrowUpDown className="h-4 w-4 opacity-50" />
      )}
    </button>
  ),
  cell: ({ row }) => formatDate(row.original.dataNascita),
},
  {
    accessorKey: "dataOnomastico",
    header: "Data Onomastico",
    cell: ({ row }) => formatDate(row.original.dataOnomastico),
  },
  {
    accessorKey: "email",
    header: "Email",
  },
   {
    accessorKey: "cell",
    header: "Callulare",
  }
];