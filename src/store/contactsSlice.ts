import axios from "axios";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { createContact } from "../api/contacts/create";
import { getContacts } from "../api/contacts/get";
import { updateContact } from "../api/contacts/update";
import { deleteContact } from "../api/contacts/delete";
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
    updateStatus: RequestStatus;
    updateError: string | null;
    updateWarning: string | null;
    deleteStatus: RequestStatus;
    deleteError: string | null;
}

const initialState: ContactState = {
    contacts: [],
    status: "idle",
    error: null,
    createStatus: "idle",
    createError: null,
    createWarning: null,
    updateStatus: "idle",
    updateError: null,
    updateWarning: null,
    deleteStatus: "idle",
    deleteError: null,
};

export const updateContactAsync = createAsyncThunk<
    { contact: Contact; warning?: string },
    { id: string; values: ContactFormValues },
    { rejectValue: string }
>("contacts/updateContactAsync", async ({ id, values }, { rejectWithValue }) => {
    try {
        const result = await updateContact(id, values);
        return {
            contact: {
                id,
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
            if (typeof apiError === "string") return rejectWithValue(apiError);
        }
        return rejectWithValue(error instanceof Error ? error.message : "Impossibile modificare il contatto.");
    }
});

export const deleteContactAsync = createAsyncThunk<
    string,
    string,
    { rejectValue: string }
>("contacts/deleteContactAsync", async (id, { rejectWithValue }) => {
    try {
        await deleteContact(id);
        return id;
    } catch (error) {
        if (axios.isAxiosError<{ error?: unknown }>(error)) {
            const apiError = error.response?.data?.error;
            if (typeof apiError === "string") return rejectWithValue(apiError);
        }
        return rejectWithValue(error instanceof Error ? error.message : "Impossibile eliminare il contatto.");
    }
});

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
            resetContactActionFeedback(state) {
                state.updateStatus = "idle";
                state.updateError = null;
                state.updateWarning = null;
                state.deleteStatus = "idle";
                state.deleteError = null;
            },
            dismissCreateFeedback(state) {
                state.createStatus = "idle";
                state.createError = null;
                state.createWarning = null;
            },
            dismissUpdateFeedback(state) {
                state.updateStatus = "idle";
                state.updateError = null;
                state.updateWarning = null;
            },
            dismissDeleteFeedback(state) {
                state.deleteStatus = "idle";
                state.deleteError = null;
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
            })
            .addCase(updateContactAsync.pending, (state) => {
                state.updateStatus = "loading";
                state.updateError = null;
                state.updateWarning = null;
            })
            .addCase(updateContactAsync.fulfilled, (state, action) => {
                state.updateStatus = "succeeded";
                state.updateWarning = action.payload.warning ?? null;
                const index = state.contacts.findIndex((contact) => contact.id === action.payload.contact.id);
                if (index >= 0) state.contacts[index] = action.payload.contact;
            })
            .addCase(updateContactAsync.rejected, (state, action) => {
                state.updateStatus = "failed";
                state.updateError = action.payload ?? action.error.message ?? "Impossibile modificare il contatto.";
            })
            .addCase(deleteContactAsync.pending, (state) => {
                state.deleteStatus = "loading";
                state.deleteError = null;
            })
            .addCase(deleteContactAsync.fulfilled, (state, action) => {
                state.deleteStatus = "succeeded";
                state.contacts = state.contacts.filter((contact) => contact.id !== action.payload);
            })
            .addCase(deleteContactAsync.rejected, (state, action) => {
                state.deleteStatus = "failed";
                state.deleteError = action.payload ?? action.error.message ?? "Impossibile eliminare il contatto.";
            });
        })
    }
);

export const {
    resetContactCreationState,
    resetContactActionFeedback,
    dismissCreateFeedback,
    dismissUpdateFeedback,
    dismissDeleteFeedback,
} = contactsSlice.actions;

export const getContactsAsync = createAsyncThunk("contacts/getContactsAsync", async()=>{
    //call api getEvents
    const response = await getContacts();
    console.log("response:"+response);
    return response;
});

export default contactsSlice.reducer;