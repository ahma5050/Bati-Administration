import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  currentUser: null,
  signUpError: null,
  signInError: null,
  updateError: null,
  loading: false,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    signupStart: (state) => {
      state.signUpError = null;
      state.loading = true;
    },
    signupSuccess: (state, action) => {
      state.currentUser = action.payload.user;
      state.signUpError = null;
      state.loading = false;
    },
    signupFail: (state, action) => {
      state.signUpError = action.payload;
      state.loading = false;
    },
    signinStart: (state) => {
      state.signInError = null;
      state.loading = true;
    },
    signinSuccess: (state, action) => {
      state.currentUser = action.payload.user;
      state.signInError = null;
      state.loading = false;
    },
    signinFail: (state, action) => {
      state.signInError = action.payload;
      state.loading = false;
    },
    updateStart: (state) => {
      state.updateError = null;
      state.loading = true;
    },
    updateSuccess: (state, action) => {
      state.currentUser = action.payload.user;
      state.updateError = null;
      state.loading = false;
    },
    updateFail: (state, action) => {
      state.updateError = action.payload;
      state.loading = false;
    },
    clearErrors: (state) => {
      state.signUpError = null;
      state.signInError = null;
      state.updateError = null;
      state.loading = false;
    },
    signOutSuccess: (state) => {
      state.currentUser = null;
      state.signUpError = null;
      state.signInError = null;
      state.updateError = null;
      state.loading = false;
    },
  },
});

export const {
  signupStart,
  signupSuccess,
  signupFail,
  signinStart,
  signinSuccess,
  signinFail,
  updateStart,
  updateSuccess,
  updateFail,
  clearErrors,
  signOutSuccess,
} = userSlice.actions;

export default userSlice.reducer;

















































// import { createSlice } from "@reduxjs/toolkit";
// import { sign } from "node:crypto";
// const initialState = {  // for all successfull thing other each for their failler
//   currentUser: null,
//   signUpError: null,
//   signInError: null,
//   updateError: null,
//   loading: false,
// };
// // not try all are nul

// // A reducer is the part of your Redux slice that contains the methods (functions) responsible for actually changing your state.

// const userSlice=createSlice({
//     name:"user", //it is id for this slice then Redux Toolkit automatically generate unique action types (like "user/signupStart")
//     initialState,
//     reducers:{
// signUpStart:(state)=>{
// state.signUpError=null,//the reasen agine null if user click signup by seting only password it say fille all info in secod attempt if you fill all info and login succesfully if we make null best success message appair but if not null still error message is display while login succesfully
// state.loading=true
// },
// signUpSccess:(state, action)=>{
// state.currentUser=action.payload;
// loading:false,
// signUpError=null
// },
// signUpFail:(state, action)=>{
// state.signUpError=action.payload;
// state.loading=false
// },
// signInSstart:(state)=>{
// signInError:null,
// loading=true
// },
// signInSuccess:(state, action)=>{
//     state.currentUser=action.payload;
//     state.signInError=null
//     state.loading=false
// },
// signInFail:(state, action)=>{
//     state.signInError=action.payload
//     state.loading=false
// },
// signOutSccess:(state)=>{
//     state.currentUser=null
//     state.loading=false
//     state.signInError=null
//     state.signUpError=null
//     state.updateError=null
// },
// updetSstart:(state)=>{
// state.updateError=null
// state.loading=true
// },
// updeSuccess:(state, action)=>{
// state.currentUser=action.payload;
// state.updateError=null
// state.loading=false
// },
// updetFail:(state, action)=>{
//     state.loading=false
//     state.updateError=null
// },
// clearError:(state)=>{
//     signInError=null
//     signUpError=null
//     updateError=null
// },


//     })


// export const {signUpStart, signUpSccess, signUpFail, signInSstart, signInFail, signInSuccess, updeSuccess, updetFail, clearError}=userSlice.actions; // export all actions from userSlice to be used by any component
// export defaultly userSlice.reducer; //export the this reducers of userSlice to create the central storage





























// action take action type done and paylod e.g type of action user/signupsuccess or user/signup succesfail
//  if succefully login paylod tkae user data come from backend if fail it take error message come from backend

// A central global storage library for React apps that holds data shared across multiple components, eliminating messy prop drilling.

// The TV Analogy 📺
// Think of a TV with a remote control:

// State = The current status of the TV

// power: "OFF"

// channel: 5

// volume: 10

// Action = The button you press on the remote

// VOLUME_UP (carrying extra data/payload: +1)

// CHANGE_CHANNEL (carrying extra data/payload: channel 8)

// In JavaScript Code
// Here is what State and Action actually look like as simple JavaScript objects:

// 1. State (The current data)
// JavaScript
// const state = {
//   volume: 10,
//   channel: 5,
//   isTvOn: true
// };
// 2. Action (The message that describes a change)
// An action always has a type (what to do) and sometimes a payload (the new data):

// JavaScript
// // Action 1: Turning up the volume
// const volumeUpAction = {
//   type: "VOLUME_UP",
//   payload: 1 // Increases volume by 1
// };

// // Action 2: Changing to a specific channel
// const changeChannelAction = {
//   type: "CHANGE_CHANNEL",
//   payload: 8 // Set channel to 8
// };
// How They Work Together


// Think of your entire global app state as a giant pizza.

// Each separate feature (like users, shopping cart, products) gets its own piece of that pizza—a slice.

// Because this specific file handles user data, calling it userSlice.js instantly tells any developer: "This file contains the Redux slice for user-related state, actions, and reducers."
// i will give slice for feature that i need to give



// How to Know What to Put in ANY Initial StateWhenever you create a new slice (like a cartSlice, productSlice, or postSlice), ask yourself these 3 simple questions:What is the main data?Example (Cart): An array of items $\rightarrow$ items: []Example (Theme): A string for dark/light mode $\rightarrow$ theme: 'light'Do I need to show a loading spinner?Example: Yes, when fetching data from a database $\rightarrow$ loading: falseDo I need to catch errors?Example: Yes, if the API call fails $\rightarrow$ error: nullSummary Formula for Initial State:$$\text{Initial State} = \text{Main Data} + \text{Loading Status} + \text{Error Tracker}$$

// Think of it like an eraser!

// If the user makes a mistake on their first try, an error message appears on the screen (e.g., "Wrong password").

// When they click the button to try again, signupStart runs.

// Setting state.signUpError = null erases that old error message from the screen so they start with a clean slate while the new loading spinner spins!