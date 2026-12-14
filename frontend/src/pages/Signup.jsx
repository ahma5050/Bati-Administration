// import React, { useState } from 'react'

// const Signup = () => {
//   const [formData, setFormData] = useState({
//     userName: '',
//     email: '',
//     password: '',
//     confirmPassword: '',
//     termsAccepted: false,
//     role: 'user', // Hidden default role sent securely
//   })

//   const [showPassword, setShowPassword] = useState(false)
//   const [error, setError] = useState('')
//   const [successMessage, setSuccessMessage] = useState('')
//   const [loading, setLoading] = useState(false)

//   const handleChange = (e) => {
//     const { name, value, type, checked } = e.target
//     setFormData((prev) => ({
//       ...prev, 
//       [name]: type === 'checkbox' ? checked : value,
//     }))
//   }

//   const handleSubmit = async (e) => {
//     e.preventDefault()
//     setError('')
//     setSuccessMessage('')

//     // 1. Frontend check: Confirm password matches
//     if (formData.password !== formData.confirmPassword) {
//       setError('Passwords do not match.')
//       return
//     }

//     // 2. Frontend check: Terms agreed
//     if (!formData.termsAccepted) {
//       setError('You must agree to the Terms of Service to create an account.')
//       return
//     }

//     // 3. Frontend check: Required fields
//     if (!formData.userName || !formData.email || !formData.password) {
//       setError('All fields are required.')
//       return
//     }

//     setLoading(true)

//     try {
//       //if you are using full url like http://localhost:5000/baseApi/userRoute/signup you don.t need to setup vit proxy configrstion 
//       //but if you use starting from base url '/baseApi/userRoute/signup you need proxy setup
//       const response = await fetch('/baseApi/UserRouter/signup', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           userName: formData.userName,
//           email: formData.email,
//           password: formData.password,
//           role: formData.role,
//           termsAccepted: formData.termsAccepted, // Sent to backend to save in DB
//         }),
//       })

//       const data = await response.json()

//       if (!response.ok) {
//         throw new Error(data.message || 'Something went wrong during registration.')
//       }

//       setSuccessMessage('Account registered successfully! Redirecting...')

//       setTimeout(() => {
//         window.location.href = '/login'
//       }, 1500)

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
//           <h1 className="text-2xl font-bold text-white tracking-tight">Create an Account</h1>
//           <p className="text-xs text-slate-400">
//             Sign up to access your document management dashboard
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

//         {/* Signup Form */}
//         <form onSubmit={handleSubmit} className="space-y-4">

//           {/* Username */}
//           <div>
//             <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
//               Username
//             </label>
//             <input
//               type="text"
//               name="userName"
//               placeholder="johndoe"
//               value={formData.userName}
//               onChange={handleChange}
//               className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700/80 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
//               required
//             />
//           </div>

//           {/* Email */}
//           <div>
//             <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
//               Email Address
//             </label>
//             <input
//               type="email"
//               name="email"
//               placeholder="name@company.com"
//               value={formData.email}
//               onChange={handleChange}
//               className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700/80 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
//               required
//             />
//           </div>

//           {/* Password */}
//           <div>
//             <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
//               Password
//             </label>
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

//           {/* Confirm Password (Frontend-only validation) */}
//           <div>
//             <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
//               Confirm Password
//             </label>
//             <input
//               type={showPassword ? 'text' : 'password'}
//               name="confirmPassword"
//               placeholder="••••••••"
//               value={formData.confirmPassword}
//               onChange={handleChange}
//               className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700/80 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
//               required
//             />
//           </div>

//           {/* Terms Agreement Checkbox (Saved to Database) */}
//           <div className="flex items-start gap-2 pt-2">
//             <input
//               type="checkbox"
//               id="termsAccepted"
//               name="termsAccepted"
//               checked={formData.termsAccepted}
//               onChange={handleChange}
//               className="mt-1 h-4 w-4 rounded bg-slate-900 border-slate-700 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-slate-900"
//             />
//             <label htmlFor="termsAccepted" className="text-xs text-slate-400 leading-tight">
//               I agree to the <a href="#terms" className="text-indigo-400 hover:underline">Terms of Service</a> and <a href="#privacy" className="text-indigo-400 hover:underline">Privacy Policy</a>.
//             </label>
//           </div>

//           {/* Submit Button */}
//           <button
//             type="submit"
//             disabled={loading}
//             className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white font-medium py-3 rounded-lg shadow-lg shadow-indigo-600/30 transition transform active:scale-[0.99] mt-2 text-sm flex items-center justify-center"
//           >
//             {loading ? 'Creating Account...' : 'Create Account'}
//           </button>
//         </form>

//         {/* Footer Link to Login */}
//         <div className="mt-8 pt-6 border-t border-slate-700/60 text-center text-xs text-slate-400">
//           Already have an account?{' '}
//           <a href="/login" className="text-indigo-400 font-semibold hover:text-indigo-300 transition">
//             Sign In
//           </a>
//         </div>

//       </div>
//     </div>
//   )
import { useState, useEffect } from 'react';
import { Building2, Lock, Mail, User, Sun, Moon } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
// Added signupStart to imports
import { clearErrors, signupStart, signupFail, signupSuccess } from '@/redux/user/userSlice';
import GoogleAuth from '@/components/GoogleAuth';
import BackButton from '@/components/BackButton';
import { useTheme } from '@/context/ThemeContext';
import { useTranslation } from 'react-i18next';

const Signup = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const rawRedirect = new URLSearchParams(location.search).get('redirect') || '/';
  const redirectTarget =
    rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '/';
  const dispatch = useDispatch();
  const { signUpError, loading } = useSelector((state) => state.user);

  const [errorMessage, setErrorMessage] = useState(null);
  const [formData, setFormData] = useState({
    userName: '',
    email: '',
    password: '',
    role: 'user',
    termsAccepted: false,
    ConfirPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    dispatch(clearErrors());
  }, [dispatch]);

  const ChangeHandller = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const submitHandller = async (e) => {
    e.preventDefault();
    setErrorMessage(null);

    if (formData.password !== formData.ConfirPassword) {
      return setErrorMessage(t('auth.passwordsMismatch'));
    }
    if (!formData.termsAccepted) {
      return setErrorMessage(t('auth.acceptAgreement'));
    }
    if (!formData.userName || !formData.email || !formData.password || !formData.ConfirPassword) {
      return setErrorMessage(t('auth.allFieldsRequired'));
    }

    try {
      // 1. Dispatch start to set loading = true in Redux state!
      dispatch(signupStart());

      const res = await fetch('/baseApi/UserRouter/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          userName: formData.userName,
          email: formData.email,
          password: formData.password,
          role: formData.role,
          termsAccepted: formData.termsAccepted
        })
      });

      const data = await res.json();

      if (!res.ok) {
        return dispatch(signupFail(data.message));
      }

      dispatch(signupSuccess(data));
      navigate(
        redirectTarget !== '/'
          ? `/Login?redirect=${encodeURIComponent(redirectTarget)}`
          : '/Login',
        { replace: true }
      );
    } catch (error) {
      setErrorMessage(error.message);
      dispatch(signupFail(error.message));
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
          <h1 className='text-xl font-bold text-white tracking-wide'>{t('auth.signUpTitle')}</h1>
          <p className='text-xs text-slate-400 mt-1'>{t('auth.signUpSubtitle')}</p>
        </div>

        {redirectTarget !== '/' && (
          <div className='w-full px-3.5 py-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-[11px] text-indigo-200 text-center'>
            {t('auth.redirectHint')}
          </div>
        )}

        <form onSubmit={submitHandller} className='flex flex-col gap-6 w-full'>

          {/* Inputs Section */}
          <div className='flex flex-col gap-4 w-full'>

            {/* UserName Field */}
            <div className='flex flex-col gap-1'>
              <label className='text-xs font-semibold text-slate-300'>{t('auth.userName')}</label>
              <div className='relative flex items-center'>
                <User className='absolute left-3 w-4 h-4 text-slate-500' />
                <input
                  type='text'
                  id='name'
                  name='userName'
                  value={formData.userName}
                  onChange={ChangeHandller}
                  placeholder={t('auth.enterFullName')}
                  className='w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500'
                />
              </div>
            </div>

            {/* Email Field */}
            <div className='flex flex-col gap-1'>
              <label className='text-xs font-semibold text-slate-300'>{t('auth.email')}</label>
              <div className='relative flex items-center'>
                <Mail className='absolute left-3 w-4 h-4 text-slate-500' />
                <input
                  type='email'
                  id='email'
                  name='email'
                  value={formData.email}
                  onChange={ChangeHandller}
                  placeholder='name@example.com'
                  className='w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500'
                />
              </div>
            </div>

            {/* Password Field */}
            <div className='flex flex-col gap-1'>
              <label className='text-xs font-semibold text-slate-300'>{t('auth.password')}</label>
              <div className='relative flex items-center'>
                <Lock className='absolute left-3 w-4 h-4 text-slate-500' />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id='password'
                  name='password'
                  value={formData.password}
                  onChange={ChangeHandller}
                  placeholder='********'
                  className='w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-16 py-2 text-sm text-white focus:outline-none focus:border-indigo-500'
                />
                <button
                  type='button'
                  onClick={() => setShowPassword(!showPassword)}
                  className='absolute right-3 text-xs text-indigo-400 hover:text-indigo-300 font-medium focus:outline-none cursor-pointer'
                >
                  {showPassword ? t('auth.hide') : t('auth.show')}
                </button>
              </div>
            </div>

            {/* Confirm Password Field */}
            <div className='flex flex-col gap-1'>
              <label className='text-xs font-semibold text-slate-300'>{t('auth.confirmPassword')}</label>
              <div className='relative flex items-center'>
                <Lock className='absolute left-3 w-4 h-4 text-slate-500' />
                <input
                  type='password'
                  id='confirm-password'
                  name='ConfirPassword'
                  value={formData.ConfirPassword}
                  onChange={ChangeHandller}
                  placeholder='********'
                  className='w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500'
                />
              </div>
            </div>

          </div>

          {/* Terms & Actions */}
          <div className='flex flex-col gap-4 w-full'>
            <div className='flex items-center gap-2 text-xs text-slate-300'>
              <input
                type='checkbox'
                id='checkbox'
                name='termsAccepted'
                checked={formData.termsAccepted}
                onChange={ChangeHandller}
                className='rounded bg-slate-900 border-slate-700 accent-indigo-600 cursor-pointer'
              />
              <label htmlFor='checkbox' className='cursor-pointer'>{t('auth.agreeTerms')}</label>
            </div>

            <button
              className='w-full bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-sm font-medium py-2.5 rounded-lg transition shadow-lg shadow-indigo-600/30 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'
              type="submit"
              disabled={loading}
            >
              {loading ? t('common.loading') : t('auth.signUpButton')}
            </button>
            <GoogleAuth redirectTo={redirectTarget} />

            {(errorMessage || signUpError) && (
              <div className='text-xs text-red-400 bg-red-950/50 border border-red-800/50 p-2.5 rounded-lg text-center'>
                {errorMessage || signUpError}
              </div>
            )}

            <div className='text-center text-xs text-slate-400 mt-2'>
              {t('auth.haveAccount')}{' '}
              <Link
                to={
                  redirectTarget !== '/'
                    ? `/Login?redirect=${encodeURIComponent(redirectTarget)}`
                    : '/Login'
                }
                onClick={() => dispatch(clearErrors())}
                className='text-indigo-400 font-medium hover:underline'
              >
                {t('auth.signInButton')}
              </Link>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
};

export default Signup;

//  {/* Logo & Header */}
//         <div className='text-center'>
//           <div className='text-2xl font-bold mb-2'> <FolderGit2 className='w-6 h-6' /></div>
//           <h1 className='text-xl font-bold text-white'>Create an Account</h1>
//           <p className='text-xs text-slate-400 mt-1'>Sign up to access your document management dashboard</p>
//         </div>