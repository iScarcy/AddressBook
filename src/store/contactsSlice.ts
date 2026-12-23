import axios from "axios";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { createContact } from "../api/contacts/create";
import { getContacts } from "../api/contacts/get";
import type { Contact } from "@/features/contacts/types/contact";
import type { ContactFormValues } from "@/features/contacts/schemas/contact-schema";

type RequestStatus = "idle" | "loading" | "succeeded" | "failed";

// Stato iniziale
interface ContactState {
    contacts: Contact[];
    status: RequestStatus;
    error: string | null;
    createStatus: RequestStatus;
    createError: string | null;
    createWarning: string | null;
}

const initialState: ContactState = {
    contacts: [],
    status: "idle",
    error: null,
    createStatus: "idle",
    createError: null,
    createWarning: null,
};

export const createContactAsync = createAsyncThunk<
    { contact: Contact; warning?: string },
    ContactFormValues,
    { rejectValue: string }
>("contacts/createContactAsync", async (values, { rejectWithValue }) => {
    try {
        const result = await createContact(values);
        return {
            contact: {
                id: result.id,
                nome: values.nome,
                cognome: values.cognome,
                dataNascita: values.dataNascita,
                luogoNascita: values.luogoNascita,
                email: values.email,
                sesso: values.sesso,
                tel: "",
                cell: values.cell,
                dataOnomastico: values.dataOnomastico || null,
            },
            warning: result.warning,
        };
    } catch (error) {
        if (axios.isAxiosError<{ error?: unknown }>(error)) {
            const apiError = error.response?.data?.error;
            if (typeof apiError === "string") {
                return rejectWithValue(apiError);
            }
        }

        return rejectWithValue(
            error instanceof Error
                ? error.message
                : "Impossibile creare il contatto."
        );
    }
});

const contactsSlice = createSlice(
    {
        name:"contacts",
        initialState,
        reducers: {
            resetContactCreationState(state) {
                state.createStatus = "idle";
                state.createError = null;
                state.createWarning = null;
            },
        },
        extraReducers:(builder => {
            builder
            .addCase(getContactsAsync.pending, (state) => {
                state.status = "loading";
                state.error = null;
            })
            .addCase(getContactsAsync.fulfilled, (state, action) => {
                state.status = "succeeded";
                state.contacts = action.payload;
            })
            .addCase(getContactsAsync.rejected, (state, action) => {
                state.status = "failed";
                state.error = action.payload as string || "Errore sconosciuto";
            })
            .addCase(createContactAsync.pending, (state) => {
                state.createStatus = "loading";
                state.createError = null;
                state.createWarning = null;
            })
            .addCase(createContactAsync.fulfilled, (state, action) => {
                state.createStatus = "succeeded";
                state.contacts.push(action.payload.contact);
                state.createWarning = action.payload.warning ?? null;
            })
            .addCase(createContactAsync.rejected, (state, action) => {
                state.createStatus = "failed";
                state.createError =
                    action.payload ?? action.error.message ?? "Impossibile creare il contatto.";
            });
        })
    }
);

export const { resetContactCreationState } = contactsSlice.actions;

export const getContactsAsync = createAsyncThunk("contacts/getContactsAsync", async()=>{
    //call api getEvents
    const response = await getContacts();
    console.log("response:"+response);
    return response;
});

export default contactsSlice.reducer;