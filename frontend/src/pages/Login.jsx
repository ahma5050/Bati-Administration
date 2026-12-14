// import React, { useState } from 'react'

// const Login = () => {
//   const [formData, setFormData] = useState({
//     emailOrUsername: '',
//     password: '',
//   })

//   const [showPassword, setShowPassword] = useState(false)
//   const [error, setError] = useState('')
//   const [successMessage, setSuccessMessage] = useState('')
//   const [loading, setLoading] = useState(false)

//   const handleChange = (e) => {
//     const { name, value } = e.target
//     setFormData((prev) => ({
//       ...prev,
//       [name]: value,
//     }))
//   }

//   const handleSubmit = async (e) => {
//     e.preventDefault()
//     setError('')
//     setSuccessMessage('')

//     if (!formData.emailOrUsername || !formData.password) {
//       setError('Please fill in all required fields.')
//       return
//     }

//     setLoading(true)

//     try {
//       const response = await fetch('/baseApi/UserRouter/login', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           email: formData.emailOrUsername, 
//           password: formData.password,
//         }),
//       })

//       const data = await response.json()

//       if (!response.ok) {
//         throw new Error(data.message || 'Invalid credentials or failed to log in.')
//       }

//       setSuccessMessage('Login successful! Redirecting to dashboard...')

//       // Safely extract the user object regardless of what key your backend uses
//       const userToStore = data.user || data.rest || data.existingUser || data

//       if (userToStore) {
//         localStorage.setItem('user', JSON.stringify(userToStore))
//       }

//       // Force full reload and send user to dashboard/home after 1 second
//       setTimeout(() => {
//         window.location.href = '/' 
//       }, 1000)

//     } catch (err) {
//       setError(err.message || 'Failed to connect to the server.')
//     } finally {
//       setLoading(false)
//     }
//   }

//   return (
//     <div className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center px-4 py-12 selection:bg-indigo-500 selection:text-white">
//       <div className="w-full max-w-md bg-slate-800/80 border border-slate-700/80 rounded-2xl p-8 shadow-2xl backdrop-blur-sm">

//         {/* Header */}
//         <div className="text-center space-y-2 mb-8">
//           <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center font-bold text-2xl shadow-lg shadow-indigo-600/30 mx-auto mb-3">
//             📁
//           </div>
//           <h1 className="text-2xl font-bold text-white tracking-tight">Welcome Back</h1>
//           <p className="text-xs text-slate-400">
//             Sign in to access your secure document workspace
//           </p>
//         </div>

//         {/* Error Alert */}
//         {error && (
//           <div className="mb-6 p-3 rounded-lg bg-rose-950/80 border border-rose-800/60 text-rose-300 text-xs flex items-center gap-2">
//             <span>⚠️</span>
//             <span>{error}</span>
//           </div>
//         )}

//         {/* Success Alert */}
//         {successMessage && (
//           <div className="mb-6 p-3 rounded-lg bg-emerald-950/80 border border-emerald-800/60 text-emerald-300 text-xs flex items-center gap-2">
//             <span>✅</span>
//             <span>{successMessage}</span>
//           </div>
//         )}

//         {/* Login Form */}
//         <form onSubmit={handleSubmit} className="space-y-4">

//           {/* Email or Username */}
//           <div>
//             <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
//               Email or Username
//             </label>
//             <input
//               type="text"
//               name="emailOrUsername"
//               placeholder="name@company.com or username"
//               value={formData.emailOrUsername}
//               onChange={handleChange}
//               className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700/80 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
//               required
//             />
//           </div>

//           {/* Password */}
//           <div>
//             <div className="flex justify-between items-center mb-1.5">
//               <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
//                 Password
//               </label>
//               <a href="#forgot" className="text-xs text-indigo-400 hover:underline">
//                 Forgot password?
//               </a>
//             </div>
//             <div className="relative">
//               <input
//                 type={showPassword ? 'text' : 'password'}
//                 name="password"
//                 placeholder="••••••••"
//                 value={formData.password}
//                 onChange={handleChange}
//                 className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700/80 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition pr-10"
//                 required
//               />
//               <button
//                 type="button"
//                 onClick={() => setShowPassword(!showPassword)}
//                 className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs text-slate-400 hover:text-slate-200"
//               >
//                 {showPassword ? 'Hide' : 'Show'}
//               </button>
//             </div>
//           </div>

//           {/* Submit Button */}
//           <button
//             type="submit"
//             disabled={loading}
//             className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white font-medium py-3 rounded-lg shadow-lg shadow-indigo-600/30 transition transform active:scale-[0.99] mt-2 text-sm flex items-center justify-center"
//           >
//             {loading ? 'Signing In...' : 'Sign In'}
//           </button>
//         </form>

//         {/* Footer Link to Signup */}
//         <div className="mt-8 pt-6 border-t border-slate-700/60 text-center text-xs text-slate-400">
//           Don't have an account?{' '}
//           <a href="/signup" className="text-indigo-400 font-semibold hover:text-indigo-300 transition">
//             Create an account
//           </a>
//         </div>

//       </div>
//     </div>
//   )
// }

// export default Login

import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Building2, Mail, Lock, Sun, Moon } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { clearErrors, signinFail, signinStart, signinSuccess } from '@/redux/user/userSlice';
import ForgotPassword from '@/components/ForgotPassword';
import GoogleAuth from '@/components/GoogleAuth';
import BackButton from '@/components/BackButton';
import { useTheme } from '@/context/ThemeContext';
import { useTranslation } from 'react-i18next';


const Login = () => {
  const { t } = useTranslation();
  const { loading, signInError } = useSelector((state) => state.user);
  const { theme, toggleTheme } = useTheme();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const rawRedirect = new URLSearchParams(location.search).get('redirect') || '/';
  const redirectTarget =
    rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '/';

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errorMessage, setErrorMessage] = useState(null);

  const [showPasswordForget, setshowPasswordForget] = useState(false)

  useEffect(() => {
    dispatch(clearErrors());
  }, [dispatch]);

  const ChangeHandller = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const SubmitHanddler = async (e) => {
    e.preventDefault();
    setErrorMessage(null);

    // Fixed validation logic
    if (!formData.email || !formData.password) {
      return setErrorMessage(t('auth.fillAllInputs'));
    }

    try {
      dispatch(signinStart());
      const res = await fetch("/baseApi/UserRouter/login", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        })
      });

      const data = await res.json();

      if (!res.ok) {
        return dispatch(signinFail(data.message));

      }

      dispatch(signinSuccess(data));
      navigate(redirectTarget, { replace: true });

    } catch (error) {
      setErrorMessage(error.message);
      dispatch(signinFail(error.message));
    }
  };

  return (
    <div className='bg-slate-50 dark:bg-slate-950 w-full min-h-screen flex justify-center items-center text-slate-900 dark:text-slate-100 px-3 sm:px-4 py-6'>
      <div className='flex flex-col items-center gap-6 p-5 sm:p-8 max-w-md w-full bg-white dark:bg-slate-900/80 backdrop-blur-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800'>
        <div className='w-full flex items-center justify-between gap-2'>
          <BackButton fallbackTo={redirectTarget} />
          <button
            type='button'
            onClick={toggleTheme}
            aria-label='Toggle Light/Dark Mode'
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className='w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 flex items-center justify-center transition cursor-pointer'
          >
            {theme === 'dark' ? (
              <Sun className='w-4 h-4 text-amber-400' />
            ) : (
              <Moon className='w-4 h-4 text-indigo-600' />
            )}
          </button>
        </div>

        {/* Logo & Header */}
        <div className='text-center flex flex-col items-center'>
          <div className='flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 mb-3 shadow-inner'>
            <Building2 className='w-6 h-6' />
          </div>
          <h1 className='text-xl font-bold text-white tracking-wide'>{t('auth.signInTitle')}</h1>

          <p className='text-xs text-slate-400 mt-1'>{!showPasswordForget ? t('auth.signInSubtitle') : t('auth.verifyForgotSubtitle')}</p>
        </div>

        {!showPasswordForget && redirectTarget !== '/' && (
          <div className='w-full px-3.5 py-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-[11px] text-indigo-200 text-center'>
            {t('auth.redirectHint')}
          </div>
        )}

        {/* Form wrapping inputs and submit button together */}
        {!showPasswordForget ? (<form className='flex flex-col gap-6 w-full' onSubmit={SubmitHanddler}>
          <div className='flex flex-col gap-4 w-full'>

            {/* Email */}
            <div className='flex flex-col gap-1.5'>
              <label className='text-xs font-semibold text-slate-300'>{t('auth.email')}</label>
              <div className='relative flex items-center'>
                <Mail className='absolute left-3 w-4 h-4 text-slate-500' />
                <input
                  onChange={ChangeHandller}
                  name='email'
                  type='email'
                  id='email'
                  value={formData.email}
                  placeholder='name@example.com'
                  className='w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-3 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition'
                />
              </div>
            </div>

            {/* Password */}
            <div className='flex flex-col gap-1.5'>
              <div className='flex justify-between items-center'>
                <label className='text-xs font-semibold text-slate-300'>{t('auth.password')}</label>
                <button
                  type="button"
                  onClick={() => setshowPasswordForget(!showPasswordForget)}
                  className='text-xs text-indigo-400 hover:underline cursor-pointer'
                >
                  {t('auth.forgotPassword')}
                </button>
              </div>
              <div className='relative flex items-center'>
                <Lock className='absolute left-3 w-4 h-4 text-slate-500' />
                <input
                  onChange={ChangeHandller}
                  name='password' // Fixed typo from passwod -> password
                  type='password'
                  id='password'
                  value={formData.password}
                  placeholder='••••••••'
                  className='w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-3 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition'
                />
              </div>
            </div>

          </div>

          {/* Actions inside form */}
          <div className='flex flex-col gap-4 w-full'>
            <button
              className='w-full bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-sm font-medium py-2.5 rounded-lg transition shadow-lg shadow-indigo-600/30 cursor-pointer disabled:opacity-50'
              type="submit"
              disabled={loading}
            >
              {loading ? t('common.loading') : t('auth.signInButton')}
            </button>

            <GoogleAuth redirectTo={redirectTarget} />

            {/* Error Message Display */}
            {(signInError || errorMessage) && (
              <div className='text-xs text-red-400 bg-red-950/50 border border-red-800/50 p-2.5 rounded-lg text-center'>
                {signInError || errorMessage}
              </div>
            )}

            <div className='text-center text-xs text-slate-400 mt-1'>
              {t('auth.noAccount')}{' '}
              <Link
                to={
                  redirectTarget !== '/'
                    ? `/Signup?redirect=${encodeURIComponent(redirectTarget)}`
                    : '/Signup'
                }
                className='text-indigo-400 font-medium hover:underline'
                onClick={() => dispatch(clearErrors())}
              >
                {t('auth.createAccountLink')}
              </Link>
            </div>
          </div>
        </form>) : (<div><ForgotPassword /></div>)}
      </div>
    </div>
  );
};

export default Login;







// when we use the method onclick, onchange, onsubmit whe to use with arow function and with out arow function
// in onClick={()=>dispatch(clearErrors())}, onChange={()=>dispatch(clearErrors())}, onSubmit={()=>dispatch(clearErrors())} we use with arow function for 3 reason
// 1 when the function to be called hase arument like onClick={()=>dispatch(clearErrors(argument))}
// 2 When executing an inline statement menas like in lineshet css <button onClick={() => dispatch(signOutSuccess())}>Sign Out</button> not separet like this
// // 1. Defined separately at the top
// const handleSignOut = () => {
//   dispatch(signOutSuccess());
// };

// return (
//   // 2. Referenced by name
//   <button onClick={handleSignOut}>Sign Out</button>
// );