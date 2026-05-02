import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Camera, Save, Lock, User, Mail, FileText } from 'lucide-react';
import { updateProfile } from '../store/slices/userSlice';
import { updateUserLocal } from '../store/slices/authSlice';
import AppLayout from '../components/layout/AppLayout';
import Avatar from '../components/shared/Avatar';
import api from '../utils/api';
import toast from 'react-hot-toast';

const Profile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);

  const [form, setForm] = useState({ name: user?.name || '', bio: user?.bio || '' });
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [passErrors, setPassErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [savingPass, setSavingPass] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const formData = new FormData();
    formData.append('name', form.name);
    formData.append('bio', form.bio);
    if (avatarFile) formData.append('avatar', avatarFile);

    const res = await dispatch(updateProfile(formData));
    if (res.meta.requestStatus === 'fulfilled') {
      dispatch(updateUserLocal(res.payload.user));
      setAvatarFile(null);
    }
    setSaving(false);
  };

  const validatePass = () => {
    const errs = {};
    if (!passForm.currentPassword) errs.currentPassword = 'Required';
    if (!passForm.newPassword) errs.newPassword = 'Required';
    else if (passForm.newPassword.length < 6) errs.newPassword = 'Min 6 characters';
    if (passForm.newPassword !== passForm.confirm) errs.confirm = 'Passwords do not match';
    setPassErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (!validatePass()) return;
    setSavingPass(true);
    try {
      await api.put('/users/password', {
        currentPassword: passForm.currentPassword,
        newPassword: passForm.newPassword,
      });
      toast.success('Password changed successfully!');
      setPassForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    }
    setSavingPass(false);
  };

  return (
    <AppLayout title="Profile">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Profile Info */}
        <div className="card p-6">
          <h3 className="text-base font-semibold text-slate-900 mb-5 pb-3 border-b border-slate-100">
            Profile Information
          </h3>

          <form onSubmit={handleProfileSave} className="space-y-5">
            {/* Avatar */}
            <div className="flex items-center gap-5">
              <div className="relative">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Preview" className="w-20 h-20 rounded-2xl object-cover ring-4 ring-indigo-50" />
                ) : (
                  <Avatar user={user} size="xl" />
                )}
                <label className="absolute -bottom-1 -right-1 w-7 h-7 bg-indigo-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-indigo-700 transition-colors shadow-sm">
                  <Camera size={13} className="text-white" />
                  <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} />
                </label>
              </div>
              <div>
                <p className="font-semibold text-slate-900">{user?.name}</p>
                <p className="text-sm text-slate-500 capitalize">{user?.role}</p>
                <p className="text-xs text-slate-400 mt-1">Click the camera icon to update your photo</p>
              </div>
            </div>

            {/* Name */}
            <div>
              <label className="label">Full Name</label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input pl-10"
                />
              </div>
            </div>

            {/* Email (read-only) */}
            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={user?.email}
                  readOnly
                  className="input pl-10 bg-slate-50 cursor-not-allowed text-slate-500"
                />
              </div>
              <p className="text-xs text-slate-400 mt-1">Email cannot be changed</p>
            </div>

            {/* Bio */}
            <div>
              <label className="label">Bio</label>
              <div className="relative">
                <FileText size={15} className="absolute left-3.5 top-3.5 text-slate-400" />
                <textarea
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  placeholder="Tell your team about yourself..."
                  rows={3}
                  maxLength={200}
                  className="input pl-10 resize-none"
                />
              </div>
              <p className="text-xs text-slate-400 mt-1">{form.bio.length}/200 characters</p>
            </div>

            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </span>
              ) : (
                <><Save size={15} /> Save Changes</>
              )}
            </button>
          </form>
        </div>

        {/* Change Password */}
        <div className="card p-6">
          <h3 className="text-base font-semibold text-slate-900 mb-5 pb-3 border-b border-slate-100">
            Change Password
          </h3>

          <form onSubmit={handlePasswordSave} className="space-y-4">
            {[
              { key: 'currentPassword', label: 'Current Password', placeholder: 'Enter current password' },
              { key: 'newPassword', label: 'New Password', placeholder: 'Min. 6 characters' },
              { key: 'confirm', label: 'Confirm New Password', placeholder: 'Repeat new password' },
            ].map(({ key, label, placeholder }) => (
              <div key={key}>
                <label className="label">{label}</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    value={passForm[key]}
                    onChange={(e) => setPassForm({ ...passForm, [key]: e.target.value })}
                    placeholder={placeholder}
                    className={`input pl-10 ${passErrors[key] ? 'input-error' : ''}`}
                  />
                </div>
                {passErrors[key] && <p className="text-xs text-red-500 mt-1">{passErrors[key]}</p>}
              </div>
            ))}

            <button type="submit" disabled={savingPass} className="btn-primary">
              {savingPass ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Updating...
                </span>
              ) : (
                <><Lock size={15} /> Update Password</>
              )}
            </button>
          </form>
        </div>

        {/* Account Info */}
        <div className="card p-6">
          <h3 className="text-base font-semibold text-slate-900 mb-4">Account Details</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Account ID</span>
              <span className="text-slate-700 font-mono text-xs">{user?._id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Role</span>
              <span className={`badge ${user?.role === 'admin' ? 'badge-purple' : 'badge-blue'}`}>
                {user?.role === 'admin' ? '👑 Admin' : '👤 Member'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Member since</span>
              <span className="text-slate-700">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default Profile;
