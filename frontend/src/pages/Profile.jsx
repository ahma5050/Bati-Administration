import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { User, Mail, Shield, Calendar, Edit3, Lock, X, Upload, CheckCircle2, AlertCircle, Bookmark, Repeat2, Heart, Archive, FileText, RotateCcw } from 'lucide-react';
import { clearErrors, updateFail, updateSuccess } from '@/redux/user/userSlice';
import BackButton from '@/components/BackButton';
import { resolveMediaUrl } from '@/utils/media';

const Profile = ({ embedded = false } = {}) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { currentUser, updateError } = useSelector((state) => state.user);
    const dispatch = useDispatch();
    const activitySectionRef = useRef(null);

    const canViewArchive = currentUser?.role === 'superadmin' || currentUser?.role === 'admin';
    const [activityTab, setActivityTab] = useState('posts');
    const [activityData, setActivityData] = useState({
        posts: [],
        saved: [],
        reposts: [],
        likes: [],
        archived: [],
    });
    const [activityLoading, setActivityLoading] = useState(false);

    const fetchActivity = useCallback(async () => {
        if (!currentUser?._id && !currentUser?.id) return;
        setActivityLoading(true);
        try {
            const res = await fetch('/api/posts/activity/me', { credentials: 'include' });
            const data = await res.json();
            if (res.ok && data.success) {
                setActivityData({
                    posts: Array.isArray(data.posts) ? data.posts : [],
                    saved: Array.isArray(data.saved) ? data.saved : [],
                    reposts: Array.isArray(data.reposts) ? data.reposts : [],
                    likes: Array.isArray(data.likes) ? data.likes : [],
                    archived: Array.isArray(data.archived) ? data.archived : [],
                });
            }
        } catch {
            // ignore network errors
        } finally {
            setActivityLoading(false);
        }
    }, [currentUser?._id, currentUser?.id]);

    useEffect(() => {
        fetchActivity();
    }, [fetchActivity]);

    const handleUndoRepost = async (postId) => {
        try {
            const res = await fetch(`/api/posts/${postId}/repost`, {
                method: 'DELETE',
                credentials: 'include',
            });
            if (res.ok) {
                setActivityData((prev) => ({
                    ...prev,
                    reposts: prev.reposts.filter((p) => String(p._id) !== String(postId)),
                }));
            }
        } catch {
            // ignore errors
        }
    };

    const handleRestoreArchived = async (postId) => {
        try {
            const res = await fetch(`/api/posts/${postId}/archive`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ isArchived: false }),
            });
            if (res.ok) {
                setActivityData((prev) => ({
                    ...prev,
                    archived: prev.archived.filter((p) => String(p._id) !== String(postId)),
                }));
            }
        } catch {
            // ignore errors
        }
    };

    const [editeProfile, setEditeProfile] = useState(false);
    const [changePassword, setChangePassword] = useState(false);

    // Feedback message states
    const [profileSuccess, setProfileSuccess] = useState('');
    const [profileErrorMsg, setProfileErrorMsg] = useState('');
    const [savingProfile, setSavingProfile] = useState(false);

    const [passwordSuccess, setPasswordSuccess] = useState('');
    const [passwordErrorMsg, setPasswordErrorMsg] = useState('');
    const [savingPassword, setSavingPassword] = useState(false);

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
            <div className="bg-slate-50 dark:bg-slate-950 w-full min-h-screen flex justify-center items-center text-slate-900 dark:text-slate-100">
                <div className="text-sm text-slate-500 dark:text-slate-400">{t('profile.loading')}</div>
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
        setSavingProfile(true);

        try {
            const dataToSend = new FormData();
            dataToSend.append('userName', formData.userName);
            dataToSend.append('email', formData.email);
            if (profileImageFile) {
                dataToSend.append('profilepic', profileImageFile);
            }

            const res = await fetch(`/baseApi/UserRouter/updetProfile/${currentUser._id}`, {
                method: 'PUT',
                credentials: 'include',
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
        } finally {
            setSavingProfile(false);
        }
    };

    const handlepasswordchange = async (e) => {
        e.preventDefault();
        setPasswordSuccess('');
        setPasswordErrorMsg('');
        dispatch(clearErrors());
        setSavingPassword(true);

        try {
            const res = await fetch(`/baseApi/UserRouter/updatePassword/${currentUser._id}`, {
                method: 'PUT',
                credentials: 'include',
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
        } finally {
            setSavingPassword(false);
        }
    };

    return (
        <div className={embedded ? 'w-full text-slate-100' : 'w-full max-w-3xl mx-auto px-2 sm:px-4 py-4 sm:py-6 text-slate-100'}>
            {!embedded && (
                <div className="hidden sm:flex mb-4 items-center justify-between">
                    <BackButton fallbackTo="/" />
                </div>
            )}
            <div className={`w-full backdrop-blur-md rounded-2xl border border-slate-800 space-y-5 sm:space-y-6 ${embedded ? 'bg-slate-950/50 p-3.5 sm:p-5 shadow-lg' : 'bg-slate-900/80 p-4 sm:p-6 shadow-2xl'}`}>

                {/* Standardized CSS Grid / Flexbox Card Header */}
                <div className="grid grid-cols-1 md:grid-cols-[auto_1fr_auto] items-center gap-4 sm:gap-5 pb-5 border-b border-slate-800">
                    {/* Avatar Container */}
                    <div className="flex justify-center md:justify-start">
                        {imagePreview ? (
                            <img
                                src={resolveMediaUrl(imagePreview)}
                                alt={currentUser.userName}
                                className="w-[72px] h-[72px] sm:w-19 sm:h-19 rounded-2xl object-cover border-2 border-indigo-500/50 shadow-lg bg-slate-950"
                            />
                        ) : (
                            <div className="w-[72px] h-[72px] sm:w-19 sm:h-19 rounded-2xl flex items-center justify-center text-center leading-none select-none text-xl sm:text-2xl font-bold text-indigo-400 border-2 border-indigo-500/50 shadow-lg bg-slate-950">
                                {currentUser.userName ? currentUser.userName.charAt(0).toUpperCase() : '?'}
                            </div>
                        )}
                    </div>

                    {/* Account Identity & Details */}
                    <div className="flex flex-col items-center md:items-start text-center md:text-left min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-1.5 sm:gap-2 max-w-full">
                            <h1 className="text-lg sm:text-xl font-bold text-white tracking-wide break-words max-w-full">{currentUser.userName}</h1>
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                                {currentUser.role === 'user' ? t('profile.verifiedCitizen') : t('profile.municipalPersonnel')}
                            </span>
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${currentUser.status === 'approved'
                                    ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/40'
                                    : currentUser.status === 'pending'
                                        ? 'bg-amber-950/90 text-amber-300 border-amber-500/40'
                                        : 'bg-rose-950/90 text-rose-300 border-rose-500/40'
                                }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${currentUser.status === 'approved' ? 'bg-emerald-400' :
                                        currentUser.status === 'pending' ? 'bg-amber-400' : 'bg-rose-400'
                                    }`} />
                                <span>
                                    {currentUser.status === 'pending'
                                        ? t('settings.statusPending')
                                        : currentUser.status === 'approved'
                                            ? t('settings.statusApproved')
                                            : currentUser.status === 'rejected'
                                                ? t('settings.statusRejected')
                                                : currentUser.status}
                                </span>
                            </span>
                        </div>
                        <p className="text-xs text-slate-400 break-all max-w-full">{currentUser.email}</p>
                        {currentUser.sector && (
                            <p className="text-[11px] text-emerald-400 font-medium break-words max-w-full">Sector: {currentUser.sector}</p>
                        )}
                    </div>

                    {/* Uniform Action Buttons */}
                    <div className="flex flex-col sm:flex-row md:flex-col gap-2 w-full md:w-auto justify-center">
                        <button
                            onClick={() => {
                                dispatch(clearErrors());
                                setEditeProfile(!editeProfile);
                                setChangePassword(false);
                                setProfileSuccess('');
                                setProfileErrorMsg('');
                            }}
                            className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition shadow-md cursor-pointer flex items-center justify-center gap-2"
                        >
                            <Edit3 className="w-3.5 h-3.5 shrink-0" />
                            <span>{editeProfile ? t('profile.closeEdit') : t('profile.editProfile')}</span>
                        </button>

                        <button
                            onClick={() => {
                                dispatch(clearErrors());
                                setChangePassword(!changePassword);
                                setEditeProfile(false);
                                setPasswordSuccess('');
                                setPasswordErrorMsg('');
                            }}
                            className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-slate-950 hover:bg-slate-800 text-slate-300 text-xs font-semibold rounded-xl border border-slate-800 transition cursor-pointer flex items-center justify-center gap-2"
                        >
                            <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{changePassword ? t('profile.closePassword') : t('profile.changePassword')}</span>
                        </button>

                        {canViewArchive && (
                            <button
                                type="button"
                                onClick={() => {
                                    setActivityTab('archived');
                                    activitySectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                }}
                                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-semibold rounded-xl border border-amber-500/30 transition cursor-pointer flex items-center justify-center gap-2"
                            >
                                <Archive className="w-3.5 h-3.5 shrink-0" />
                                <span>{t('profile.viewArchive')}</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
                    <div className="flex flex-col gap-1 p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/70">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-medium">
                            <Shield className="w-3.5 h-3.5 text-indigo-400" />
                            <span>{t('profile.authorityTier')}</span>
                        </div>
                        <p className="text-sm font-semibold text-slate-200 capitalize">{currentUser.role}</p>
                    </div>

                    <div className="flex flex-col gap-1 p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/70">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-medium">
                            <Mail className="w-3.5 h-3.5 text-indigo-400" />
                            <span>{t('profile.accountClass')}</span>
                        </div>
                        <p className="text-sm font-semibold text-slate-200">
                            {currentUser.accountClass === 'MUNICIPAL_PERSONNEL' || currentUser.role !== 'user'
                                ? t('profile.municipalPersonnel')
                                : t('profile.verifiedCitizen')}
                        </p>
                    </div>

                    <div className="flex flex-col gap-1 p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/70">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-medium">
                            <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                            <span>{t('profile.memberSince')}</span>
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
                            <h2 className="text-sm font-semibold text-white">{t('profile.editDetails')}</h2>
                            <button type="button" onClick={() => setEditeProfile(false)} className="text-slate-400 hover:text-white">
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Username Input */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs text-slate-400 font-medium">{t('profile.username')}</label>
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
                            <label className="text-xs text-slate-400 font-medium">{t('profile.emailAddress')}</label>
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
                            <label className="text-xs text-slate-400 font-medium">{t('profile.profilePicture')}</label>
                            <div className="flex items-center gap-2">
                                <label className="w-full flex items-center justify-center gap-2 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 cursor-pointer transition">
                                    <Upload className="w-4 h-4 text-indigo-400" />
                                    <span className="truncate">{profileImageFile ? profileImageFile.name : t('profile.chooseFile')}</span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        className="hidden"
                                    />
                                </label>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={savingProfile}
                            data-saving={savingProfile ? 'true' : undefined}
                            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium py-2 rounded-lg transition inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:brightness-75 disabled:cursor-not-allowed"
                        >
                            {savingProfile ? (
                                <>
                                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                                    <span>Saving...</span>
                                </>
                            ) : (
                                'Save Changes'
                            )}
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
                        <button
                            type="submit"
                            disabled={savingPassword}
                            data-saving={savingPassword ? 'true' : undefined}
                            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium py-2 rounded-lg transition inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:brightness-75 disabled:cursor-not-allowed"
                        >
                            {savingPassword ? (
                                <>
                                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                                    <span>Saving...</span>
                                </>
                            ) : (
                                'Update Password'
                            )}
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

                {/* Activity & Archive Horizontal Icon Tabs */}
                <div ref={activitySectionRef} className="pt-2 border-t border-slate-800 space-y-4">
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar border-b border-slate-800 pb-2">
                        {[
                            { id: 'posts', label: t('profile.tabPosts'), icon: FileText, count: activityData.posts.length },
                            { id: 'saved', label: t('profile.tabSaved'), icon: Bookmark, count: activityData.saved.length },
                            { id: 'reposts', label: t('profile.tabReposts'), icon: Repeat2, count: activityData.reposts.length },
                            { id: 'likes', label: t('profile.tabLikes'), icon: Heart, count: activityData.likes.length },
                            ...(canViewArchive
                                ? [{ id: 'archived', label: t('profile.tabArchived'), icon: Archive, count: activityData.archived.length }]
                                : []),
                        ].map((tabItem) => {
                            const TabIcon = tabItem.icon;
                            const isActive = activityTab === tabItem.id;
                            return (
                                <button
                                    key={tabItem.id}
                                    type="button"
                                    onClick={() => setActivityTab(tabItem.id)}
                                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer shrink-0 ${
                                        isActive
                                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                                            : 'bg-slate-950/60 text-slate-400 hover:text-white border border-slate-800'
                                    }`}
                                >
                                    <TabIcon className="w-3.5 h-3.5 shrink-0" />
                                    <span>{tabItem.label}</span>
                                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-300'}`}>
                                        {tabItem.count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {activityLoading ? (
                        <div className="py-8 text-center text-xs text-slate-400">{t('common.loading')}</div>
                    ) : (() => {
                        const items = activityData[activityTab] || [];
                        if (items.length === 0) {
                            const emptyKey =
                                activityTab === 'saved'
                                    ? 'profile.emptySaved'
                                    : activityTab === 'reposts'
                                        ? 'profile.emptyReposts'
                                        : activityTab === 'likes'
                                            ? 'profile.emptyLikes'
                                            : activityTab === 'archived'
                                                ? 'profile.emptyArchived'
                                                : 'profile.emptyPosts';
                            return (
                                <div className="py-8 text-center text-xs text-slate-500 italic bg-slate-950/50 rounded-xl border border-slate-800/70">
                                    {t(emptyKey)}
                                </div>
                            );
                        }
                        return (
                            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                                {items.map((item) => (
                                    <div
                                        key={item._id}
                                        className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-indigo-500/40 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => navigate(`/posts/${item._id}`)}
                                            className="text-left min-w-0 flex-1 space-y-1 cursor-pointer"
                                        >
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                                                    {item.sector}
                                                </span>
                                                <span className="text-[10px] text-slate-500 font-mono">
                                                    {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ''}
                                                </span>
                                            </div>
                                            <p className="text-xs font-bold text-white truncate">{item.title}</p>
                                            <p className="text-[11px] text-slate-400 line-clamp-1">{item.content}</p>
                                        </button>

                                        {activityTab === 'reposts' && (
                                            <button
                                                type="button"
                                                onClick={() => handleUndoRepost(item._id)}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-[11px] font-semibold cursor-pointer shrink-0"
                                            >
                                                <RotateCcw className="w-3.5 h-3.5" />
                                                <span>{t('profile.undoRepost')}</span>
                                            </button>
                                        )}

                                        {activityTab === 'archived' && canViewArchive && (
                                            <button
                                                type="button"
                                                onClick={() => handleRestoreArchived(item._id)}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold cursor-pointer shrink-0"
                                            >
                                                <RotateCcw className="w-3.5 h-3.5" />
                                                <span>{t('post.restorePost')}</span>
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        );
                    })()}
                </div>

            </div>
        </div>
    );
};

export default Profile;