import type { Middleware } from "@reduxjs/toolkit";

export const LoggedDispatch: Middleware =
    (store) => (next) => (action) => {
        console.log("Action:", action);
        console.log("State:", store.getState());

        return next(action);
    };