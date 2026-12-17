import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";   
import { getContacts } from "../api/contacts/get";
import { type Contact } from "@/features/contacts/types/contact";

// Stato iniziale
interface ContactState {
    contacts: Contact[];
    status: "idle" | "loading" | "succeeded" | "failed";
    error: string | null;
}

const initialState: ContactState = {
    contacts: [],
    status: "idle",
    error: null
};


const contactsSlice = createSlice(
    {
        name:"contacts",
        initialState,
        reducers:{},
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
            });
        })
    }
);

export const getContactsAsync = createAsyncThunk("contacts/getContactsAsync", async()=>{
    //call api getEvents
    const response = await getContacts();
    console.log("response:"+response);
    return response;
});

export default contactsSlice.reducer;