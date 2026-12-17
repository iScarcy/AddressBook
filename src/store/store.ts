import { configureStore } from "@reduxjs/toolkit";
import contactsSlice from "./contactsSlice";
import { LoggedDispatch } from "../middlewares/LoggedDispatch";

export const store = configureStore({
    reducer: {
        contacts: contactsSlice
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(LoggedDispatch)
});

// Tipi utili per TypeScript
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;