import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const ResetPassword = () => {
    const { token } = useParams(); // 👈 Grabs the ${resetToken} from the URL link
    const navigate = useNavigate();

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (password !== confirmPassword) {
            return setError('Passwords do not match.');
        }

        if (password.length < 6) {
            return setError('Password must be at least 6 characters long.');
        }

        try {
            setLoading(true);
            // Send the token in the URL params and the new password in the body
            const res = await fetch(`/baseApi/UserRouter/reset-password/${token}`, {
                method: 'PUT', // or 'PUT' depending on your backend route
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password })
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || 'Failed to reset password.');
            }

            setMessage('Password reset successful! Redirecting to login...');
            setTimeout(() => {
                navigate('/Login'); // Redirect user to login after 2 seconds
            }, 2000);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 max-w-md w-full mx-auto bg-white dark:bg-slate-900 rounded-2xl text-slate-900 dark:text-white shadow-xl border border-slate-200 dark:border-slate-800">
            <h2 className="text-2xl font-bold mb-2">Reset Password</h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm mb-6">
                Please enter your new password below.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">New Password</label>
                    <input
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 text-sm"
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Confirm New Password</label>
                    <input
                        type="password"
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 text-sm"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 rounded-xl transition duration-200 text-sm shadow-lg shadow-indigo-600/30 disabled:opacity-50"
                >
                    {loading ? 'Updating Password...' : 'Reset Password'}
                </button>
            </form>

            {error && (
                <div className="mt-4 p-3 bg-red-950/50 border border-red-800/50 rounded-xl text-red-400 text-sm">
                    {error}
                </div>
            )}

            {message && (
                <div className="mt-4 p-3 bg-indigo-950/50 border border-indigo-800/50 rounded-xl text-indigo-400 text-sm">
                    {message}
                </div>
            )}
        </div>
    );
};

export default ResetPassword;