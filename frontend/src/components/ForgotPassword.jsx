import { updateFail, updateStart, updateSuccess } from '@/redux/user/userSlice'
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'

const ForgotPassword = () => {
  const { updateError } = useSelector((state) => state.user)
  const dispatch = useDispatch()

  const [emailInput, setEmailInput] = useState({
    email: ''
  })
  const [error, setError] = useState(null)
  const [successMessage, setSuccessMessage] = useState(null)

  const emailChangeHandler = (e) => {
    const { name, value } = e.target
    setEmailInput((prev) => ({
      ...prev, [name]: value,
    }))
  }

  const Submitemailhandler = async (e) => {
    e.preventDefault()
    setError(null)
    setSuccessMessage(null)

    // Fix: check the inner email string and stop execution
    if (!emailInput.email.trim()) {
      setError('Email is required')
      return
    }

    try {
      dispatch(updateStart())

      // Fix: Send { email: emailInput.email } and remove currentUser._id since user is logged out
      const res = await fetch(`/baseApi/UserRouter/forgetpassword`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput.email })
      })
      const data = await res.json()

      if (!res.ok) {
        dispatch(updateFail(data.message))
        return
      }

      dispatch(updateSuccess(data))
      setSuccessMessage(data.message || 'Password reset link sent to your email!')

    } catch (err) {
      dispatch(updateFail(err.message))
      setError('Something went wrong. Please try again.')
    }
  }

  return (
    <div className="p-6 max-w-md w-full mx-auto bg-white dark:bg-slate-900 rounded-2xl text-slate-900 dark:text-white shadow-xl border border-slate-200 dark:border-slate-800">
      <h2 className="text-2xl font-bold mb-2">Forgot Password</h2>
      <p className="text-slate-600 dark:text-slate-400 text-sm mb-6">
        Enter your registered email and we'll send you a link to reset your password.
      </p>

      {/* Fix: Added onSubmit handler here */}
      <form onSubmit={Submitemailhandler} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
          <input
            name='email'
            type="email"
            value={emailInput.email}
            placeholder="name@example.com"
            onChange={emailChangeHandler}
            className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 text-sm"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 rounded-xl transition duration-200 text-sm shadow-lg shadow-indigo-600/30"
        >
          Send Reset Link
        </button>
      </form>

      {(error || updateError) && (
        <div className="mt-4 p-3 bg-red-950/50 border border-red-800/50 rounded-xl text-red-400 text-sm">
          <span>{updateError || error}</span>
        </div>
      )}

      {successMessage && (
        <div className="mt-4 p-3 bg-indigo-950/50 border border-indigo-800/50 rounded-xl text-indigo-400 text-sm">
          <span>{successMessage}</span>
        </div>
      )}
    </div>
  )
}

export default ForgotPassword