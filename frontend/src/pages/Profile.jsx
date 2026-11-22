import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { User, Mail, Shield, Calendar, Edit3, Lock, X, Upload, CheckCircle2, AlertCircle } from 'lucide-react';
import { clearErrors, updateFail, updateSuccess } from '@/redux/user/userSlice';

const Profile = () => {
    const { currentUser, updateError } = useSelector((state) => state.user);
    const dispatch = useDispatch();

    const [editeProfile, setEditeProfile] = useState(false);
    const [changePassword, setChangePassword] = useState(false);

    // Feedback message states
    const [profileSuccess, setProfileSuccess] = useState('');
    const [profileErrorMsg, setProfileErrorMsg] = useState('');

    const [passwordSuccess, setPasswordSuccess] = useState('');
    const [passwordErrorMsg, setPasswordErrorMsg] = useState('');

    const [passwordUpdet, setpasswordUpdet] = useState({
        password: '',
        newPassword: ''
    });

    const handlechangepassword = (e) => {
        const { name, value } = e.target;
        setpasswordUpdet((prev) => ({
            ...prev, [name]: value,
        }));
    };

    // Form states including email and profile picture file
    const [formData, setFormData] = useState({
        userName: currentUser?.userName || '',
        email: currentUser?.email || '',
    });
    const [profileImageFile, setProfileImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(currentUser?.profilepic || '');

    // Keep image preview synced if currentUser updates
    useEffect(() => {
        if (currentUser?.profilepic) {
            setImagePreview(currentUser.profilepic);
        }
    }, [currentUser?.profilepic]);

    if (!currentUser) {
        return (
            <div className="bg-slate-950 w-full min-h-screen flex justify-center items-center text-slate-100">
                <div className="text-sm text-slate-400">Loading profile...</div>
            </div>
        );
    }

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Handle file selection from local device file manager
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setProfileImageFile(file);
            setImagePreview(URL.createObjectURL(file)); // Local preview URL before upload look like blob:http://... or https://res.cloudinary.com
        }
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setProfileSuccess('');
        setProfileErrorMsg('');
        dispatch(clearErrors());

        try {
            const dataToSend = new FormData();
            dataToSend.append('userName', formData.userName);
            dataToSend.append('email', formData.email);
            if (profileImageFile) {
                dataToSend.append('profilepic', profileImageFile);
            }

            const res = await fetch(`/baseApi/UserRouter/updetProfile/${currentUser._id}`, {
                method: 'PUT',
                body: dataToSend
            });

            const data = await res.json();
            if (!res.ok) {
                dispatch(updateFail(data.message));
                setProfileErrorMsg(data.message || 'Failed to update profile');
                return;
            }

            dispatch(updateSuccess(data));
            setProfileSuccess('Profile updated successfully!');
        } catch (error) {
            dispatch(updateFail(error.message));
            setProfileErrorMsg(error.message);
        }
    };

    const handlepasswordchange = async (e) => {
        e.preventDefault();
        setPasswordSuccess('');
        setPasswordErrorMsg('');
        dispatch(clearErrors());

        try {
            const res = await fetch(`/baseApi/UserRouter/updatePassword/${currentUser._id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    password: passwordUpdet.password,
                    newPassword: passwordUpdet.newPassword
                })
            });

            const data = await res.json();
            if (!res.ok) {
                dispatch(updateFail(data.message));
                setPasswordErrorMsg(data.message || 'Failed to update password');
                return;
            }

            dispatch(updateSuccess(data));
            setPasswordSuccess('Password updated successfully!');
            setpasswordUpdet({ password: '', newPassword: '' });
        } catch (error) {
            setPasswordErrorMsg(error.message);
        }
    };

    return (
        <div className="bg-slate-950 w-full min-h-screen flex justify-center items-center text-slate-100 px-4 py-12">
            <div className="flex flex-col items-center gap-6 p-8 max-w-lg w-full bg-slate-900/80 backdrop-blur-md rounded-2xl shadow-2xl border border-slate-800">

                {/* Header & Avatar Section */}
                <div className="text-center flex flex-col items-center w-full">
                    {/* Avatar Container */}
                    <div className="relative mb-4">
                        {imagePreview ? (
                            <img
                                src={
                                    imagePreview.startsWith('blob:') || imagePreview.startsWith('http')
                                        ? imagePreview
                                        : `http://localhost:5000${imagePreview}`
                                }
                                alt={currentUser.userName}
                                className="w-24 h-24 rounded-2xl object-cover border-2 border-indigo-500/50 shadow-2xl shadow-indigo-600/30 bg-slate-950"
                            />
                        ) : (
                            <div className="w-24 h-24 rounded-2xl flex items-center justify-center text-3xl font-bold text-indigo-400 border-2 border-indigo-500/50 shadow-2xl shadow-indigo-600/30 bg-slate-900">
                                {currentUser.userName ? currentUser.userName.charAt(0).toUpperCase() : '?'}
                            </div>
                        )}
                    </div>

                    <h1 className="text-2xl font-bold text-white tracking-wide">{currentUser.userName}</h1>
                    <p className="text-xs text-slate-400 mt-1">{currentUser.email}</p>

                    {/* Centered Status Badge below the name/email */}
                    <div className="mt-3 flex justify-center">
                        <span className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider backdrop-blur-xl shadow-xl border transition-all duration-300 ${currentUser.status === 'approved'
                                ? 'bg-emerald-950/95 text-emerald-300 border-emerald-500/40 shadow-emerald-950/80'
                                : currentUser.status === 'pending'
                                    ? 'bg-amber-950/95 text-amber-300 border-amber-500/40 shadow-amber-950/80'
                                    : 'bg-rose-950/95 text-rose-300 border-rose-500/40 shadow-rose-950/80'
                            }`}>
                            <span className={`w-2 h-2 rounded-full animate-pulse ${currentUser.status === 'approved' ? 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]' :
                                    currentUser.status === 'pending' ? 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.9)]' :
                                        'bg-rose-400 shadow-[0_0_10px_rgba(251,113,133,0.9)]'
                                }`} />
                            <span>{currentUser.status}</span>
                        </span>
                    </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-4 w-full py-4 border-y border-slate-800">
                    <div className="flex flex-col gap-1 p-3 rounded-xl bg-slate-950/50 border border-slate-800/60">
                        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                            <Shield className="w-3.5 h-3.5 text-indigo-400" />
                            <span>Role</span>
                        </div>
                        <p className="text-sm font-semibold text-slate-200 capitalize">{currentUser.role}</p>
                    </div>

                    <div className="flex flex-col gap-1 p-3 rounded-xl bg-slate-950/50 border border-slate-800/60">
                        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                            <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                            <span>Member Since</span>
                        </div>
                        <p className="text-sm font-semibold text-slate-200">
                            {currentUser.createdAt ? new Date(currentUser.createdAt).toLocaleDateString() : 'N/A'}
                        </p>
                    </div>
                </div>

                {/* CONDITIONAL FORM: Edit Profile View */}
                {editeProfile && (
                    <form onSubmit={handleUpdateProfile} className="w-full bg-slate-950/80 border border-slate-800 p-4 rounded-xl space-y-4">
                        <div className="flex justify-between items-center">
                            <h2 className="text-sm font-semibold text-white">Edit Profile Details</h2>
                            <button type="button" onClick={() => setEditeProfile(false)} className="text-slate-400 hover:text-white">
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Username Input */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs text-slate-400 font-medium">Username</label>
                            <input
                                type="text"
                                name="userName"
                                value={formData.userName}
                                onChange={handleChange}
                                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                                required
                            />
                        </div>

                        {/* Email Input */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs text-slate-400 font-medium">Email Address</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                                required
                            />
                        </div>

                        {/* File Manager Upload Input */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs text-slate-400 font-medium">Profile Picture (From Device)</label>
                            <div className="flex items-center gap-2">
                                <label className="w-full flex items-center justify-center gap-2 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 cursor-pointer transition">
                                    <Upload className="w-4 h-4 text-indigo-400" />
                                    <span className="truncate">{profileImageFile ? profileImageFile.name : "Choose file..."}</span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        className="hidden"
                                    />
                                </label>
                            </div>
                        </div>

                        <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium py-2 rounded-lg transition">
                            Save Changes
                        </button>

                        {/* Success / Error Banners */}
                        {profileSuccess && (
                            <div className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 text-xs">
                                <CheckCircle2 className="w-4 h-4 shrink-0" />
                                <span>{profileSuccess}</span>
                            </div>
                        )}
                        {(profileErrorMsg || updateError) && (
                            <div className="flex items-center gap-2 p-2.5 rounded-lg bg-rose-950/60 border border-rose-500/30 text-rose-300 text-xs">
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                <span>{profileErrorMsg || updateError}</span>
                            </div>
                        )}
                    </form>
                )}

                {/* CONDITIONAL FORM: Change Password View */}
                {changePassword && (
                    <form onSubmit={handlepasswordchange} className="w-full bg-slate-950/80 border border-slate-800 p-4 rounded-xl space-y-4">
                        <div className="flex justify-between items-center">
                            <h2 className="text-sm font-semibold text-white">Change Password</h2>
                            <button type="button" onClick={() => setChangePassword(false)} className="text-slate-400 hover:text-white">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs text-slate-400 font-medium">Current Password</label>
                            <input
                                type="password"
                                name="password"
                                placeholder="••••••••"
                                value={passwordUpdet.password}
                                onChange={handlechangepassword}
                                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                                required
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs text-slate-400 font-medium">New Password</label>
                            <input
                                type="password"
                                name="newPassword"
                                placeholder="••••••••"
                                value={passwordUpdet.newPassword}
                                onChange={handlechangepassword}
                                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                                required
                            />
                        </div>
                        <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium py-2 rounded-lg transition">
                            Update Password
                        </button>

                        {/* Success / Error Banners */}
                        {passwordSuccess && (
                            <div className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 text-xs">
                                <CheckCircle2 className="w-4 h-4 shrink-0" />
                                <span>{passwordSuccess}</span>
                            </div>
                        )}
                        {passwordErrorMsg && (
                            <div className="flex items-center gap-2 p-2.5 rounded-lg bg-rose-950/60 border border-rose-500/30 text-rose-300 text-xs">
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                <span>{passwordErrorMsg}</span>
                            </div>
                        )}
                    </form>
                )}

                {/* Action Buttons */}
                <div className="flex flex-col gap-3 w-full">
                    <button
                        onClick={() => {
                            dispatch(clearErrors());
                            setEditeProfile(!editeProfile);
                            setChangePassword(false);
                            setProfileSuccess('');
                            setProfileErrorMsg('');
                        }}
                        className="w-full bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-sm font-medium py-2.5 rounded-lg transition shadow-lg shadow-indigo-600/30 cursor-pointer flex items-center justify-center gap-2"
                    >
                        <Edit3 className="w-4 h-4" />
                        {editeProfile ? 'Close Edit' : 'Edit Profile'}
                    </button>

                    <button
                        onClick={() => {
                            dispatch(clearErrors());
                            setChangePassword(!changePassword);
                            setEditeProfile(false);
                            setPasswordSuccess('');
                            setPasswordErrorMsg('');
                        }}
                        className="w-full bg-slate-950 hover:bg-slate-800 text-slate-300 text-sm font-medium py-2.5 rounded-lg border border-slate-800 transition cursor-pointer flex items-center justify-center gap-2"
                    >
                        <Lock className="w-4 h-4 text-slate-400" />
                        {changePassword ? 'Close Password' : 'Change Password'}
                    </button>
                </div>

            </div>
        </div>
    );
};

export default Profile;