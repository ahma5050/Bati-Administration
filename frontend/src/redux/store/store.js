import { configureStore, combineReducers } from '@reduxjs/toolkit';
import {
  persistReducer, // their uase is exist at the bottome of this page 
  persistStore,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER
} from "redux-persist";

import userReducer from "../user/userSlice"; // importing the reducer of the userSlice in any name that i want

// 1. Combine all reducers in one and put in single variable called rootReducer
// it is normal reducers that they take functions
const rootReducer = combineReducers({
  user: userReducer,
});

const storage = {
  getItem: (key) => {
    return Promise.resolve(localStorage.getItem(key));
  },
  setItem: (key, value) => {
    return Promise.resolve(localStorage.setItem(key, value));
  },
  removeItem: (key) => {
    return Promise.resolve(localStorage.removeItem(key));
  },
};

// 2. Persistance storage  configuration rule
const persistConfig = {
  key: "root", // key: "root": The name is id or identifier for the saved storage data inside localStorage
  storage,  // localstorage
  version: 1, // version: 1: Tracks the schema version of your stored state if you need to migrate or clear old data structures later.
};
// using method persistReducer we create smart reducer that take complete plan bluprint to isten change of state in redux and to save the change of state where to save the chage of statethis is to localstorage and after refrash to grap back the saved data to redux this rule used after by persistor object created to perform this action
// 3. Create the persisted reducer

const persistedReducer = persistReducer(persistConfig, rootReducer);


// 4. Configure the store
//Every Browser Has a JavaScript "Engine"
//When you open a website, that browser engine takes your JavaScript code and runs it. To do that, it borrows a tiny slice of your computer, phone, or tablet's actual physical RAM to hold your variables, functions, and your Redux store.
// If you are on a laptop with 16GB of RAM, Chrome uses a tiny fraction of that RAM to run websites and store things like your Redux state.
//If you close the browser tab, the browser instantly frees up that RAM, and everything stored purely in JavaScript memory disappears.
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

// 5. Create the persistor for PersistGate
// "Hey Redux-Persist, take my cash register (store), attach an automatic security guard to it, and give me that guard so I can control him. I will call this guard persistor."
// What does this guard (persistor) do for you?
//Watches the cash: Every time something changes in your Redux store (like a user logging in), the guard copies it and locks it away in a safe box (localStorage).
//Restores the cash: When you refresh your web page, the guard runs over to the safe box, grabs your data, and puts it back into the cash register before anyone can look at the page.
// so persistStore() manager object persistor that we consider it as gured
export const persistor = persistStore(store);







































/*

Action Types (Commands)
Note: These are automatic internal actions that happen behind the scenes.

PERSIST: "Start watching." Turns on storage tracking when the app opens.

REHYDRATE: "Load the data." Puts saved data back into your Redux store.

FLUSH: "Save right now!" Forces immediate saving of any pending data.

PAUSE: "Freeze." Temporarily stops saving changes to storage.

PURGE: "Delete all!" Erases all saved data from storage (like on logout).

REGISTER: "Connect." Registers a new piece of state to be saved.

Here is a detailed breakdown of what each function from redux-persist does, why they are used, and whether they are important.

What are these actions?
JavaScript
FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER
These are internal action types built directly into redux-persist. They represent the exact steps redux-persist takes as it saves your app's state to storage (like localStorage or AsyncStorage) and loads it back when the app starts up.

What Each Action Does & Its Usage
REHYDRATE

What it does: Fires automatically when your app launches. It reads saved state from storage and injects (hydrates) it back into your Redux store.

Usage: Used when you want your app to remember a user's session, theme, or cart items after a page refresh.

PERSIST

What it does: Fired when redux-persist initializes and registers state persistence for your store.

Usage: Prepares the persistence process when the app boots up.

PURGE

What it does: Manually or automatically clears saved state out of local storage.

Usage: Triggered when a user logs out so their saved personal state is completely erased from browser storage.

FLUSH

What it does: Forces redux-persist to immediately write any pending state changes from memory into storage, bypassing the standard debounce/delay timers.

Usage: Used right before an app closes or when critical state updates must be saved immediately.

PAUSE

What it does: Temporarily stops redux-persist from writing state changes to local storage.

Usage: Used when performing background or batch operations where you don't want every tiny state update constantly writing to disk.

REGISTER

What it does: Registers a storage engine (like localStorage) with the Redux persist process.

Usage: Handled automatically under the hood during setup.

Why are they ignored in serializableCheck?
By default, Redux Toolkit expects every action dispatched in your app to be a plain JS object containing simple, serializable data (strings, numbers, booleans, arrays, plain objects).

However, redux-persist includes non-serializable values inside these specific actions (like JavaScript Promises or internal function callbacks).

If you do not ignore them in serializableCheck, Redux Toolkit will flag them and flood your browser developer console with red warning messages like:

A non-serializable value was detected in an action, in the path: 'register'

Are They Important?
Yes, absolutely. Including them inside ignoredActions is essential when using Redux Toolkit with redux-persist.

Why it matters: It stops Redux Toolkit from throwing false-alarm warnings while still allowing Redux to check for serializability errors across the rest of your custom code (like your user slice actions).

Is there a specific feature you are implementing with persist, like auto-logout or partial state saving?
*/