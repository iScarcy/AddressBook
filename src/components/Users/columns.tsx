"use client"

import { createColumnHelper } from "@tanstack/react-table"


import { type DataTableFeatures } from "./data-table-features"
import type { IUser } from "@/models/IUser"

import { MoreHorizontal } from "lucide-react"
 
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
   
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
 

// Use `accessor` for data columns and `display` for columns without one.
const columnHelper = createColumnHelper<DataTableFeatures, IUser>()

export const columns = columnHelper.columns([
  columnHelper.accessor("nome", {
    header: "Nome",
  }),
  columnHelper.accessor("cognome", {
    header: "Cognome",
  }),
  columnHelper.accessor("email", {
    header: "Email",
  }),
  columnHelper.accessor("dataNascita", {
    header: "Data di Nascita",
    cell: ({row}) => {
        const date = new Date(row.getValue("dataNascita"));

        return date.toLocaleDateString("it-IT");
    }
  }),
  columnHelper.accessor("sesso", {
    header: "Sesso",
  }),
  columnHelper.accessor("dataOnomastico", {
    header: "Data Onomastico",
    cell: ({row}) => {
        
        if(row.getValue("dataOnomastico")==null)
            return;
        
        
        const date = new Date(row.getValue("dataOnomastico"));
        if(date==null)
            return;

        return date.toLocaleDateString("it-IT");
    }
  }),
  columnHelper.display({
    id: "actions",
  
    cell: ({ row }) => {
      const user = row.original
  
      return (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                className="h-8 w-8 p-0"
              />
            }
          >
            <span className="sr-only">Apri menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </DropdownMenuTrigger>
  
          <DropdownMenuContent align="end">
            <DropdownMenuItem>
              Dettaglio
            </DropdownMenuItem>
  
            <DropdownMenuItem>
              Modifica
            </DropdownMenuItem>
  
            <DropdownMenuItem>
              Elimina
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  })
])