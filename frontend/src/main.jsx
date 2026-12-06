import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './i18n.js'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from './redux/store/store.js';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './context/ThemeContext.jsx';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 30 * 1000,
    },
  },
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <Provider store={store}>
            <PersistGate loading={null} persistor={persistor}>
              <App />
            </PersistGate>
          </Provider>
        </QueryClientProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)

/*
Putting both <Provider> and <PersistGate> right here at the very top of your app (wrapping <App/>) ensures that every single component in your entire website has access to your Redux state and your persistent storage right from the moment the app loads.

Here is why wrapping <App/> with both of them is necessary:

1. <Provider store="{store}"> (Redux)
What it does: It injects your global Redux store into React's context.

Why it wraps <App/> here: By putting it at the absolute top level, every component inside <App/> (like your Navbar, Profile page, Buttons, etc.) can talk to Redux using hooks like useSelector or useDispatch. If you didn't put this at the top, components wouldn't know where Redux is and your app would crash.

2. <PersistGate loading="{null}" persistor="{persistor}"> (Redux-Persist)
What it does: It acts as a safety shield that pauses your app from rendering until redux-persist finishes loading your saved data out of localStorage and puts it back into Redux.

Why it wraps <App/> here:

If you didn't use PersistGate, your <App/> would load instantly.

For a split second, Redux would be empty (showing currentUser: null), and your website might flash a "Login" screen or redirect a logged-in user away before localStorage has time to finish loading.

By wrapping <App/> with PersistGate, it says: "Wait! Don't show the app yet. Let the persistor finish loading the user data from localStorage first. Once it's ready, then render <App/>."

Summary of the Flow at Startup:
App starts up.

PersistGate stops <App/> from rendering for a millisecond.

persistor grabs saved user data from localStorage and puts it into the store (RAM).

Provider makes that store available to everything.

PersistGate sees that loading is done and finally renders <App/> with the user already logged in!
*/