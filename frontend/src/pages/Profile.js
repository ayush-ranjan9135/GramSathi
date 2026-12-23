import React, { useState, useEffect, useContext } from 'react';
import { toast } from 'react-toastify';
import { LuCamera, LuCheck, LuPencil } from 'react-icons/lu';
import { getProfile, updateProfile } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { Avatar } from '../components/Sidebar';
import { Badge, Card, Field, Page, PageHeader, SkeletonList, SubmitButton } from '../components/ui';
import { formatDate, ROLE_LABELS } from '../utils/format';

const toForm = (profile) => ({
  name: profile.name || '',
  email: profile.email || '',
  village: profile.village || '',
  address: profile.address || '',
  profilePic: profile.profilePic || '',
});

const Profile = () => {
  const { loadUser } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [failed, setFailed] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(toForm({}));
  const bind = (field) => ({ value: formData[field], onChange: (e) => setFormData({ ...formData, [field]: e.target.value }) });

  useEffect(() => { loadProfile(); }, []);

  const loadProfile = async () => {
    try {
      const { data } = await getProfile();
      setProfile(data);
      setFormData(toForm(data));
      setFailed(false);
    } catch (error) {
      toast.error('Failed to load profile');
      setFailed(true);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setFormData((current) => ({ ...current, profilePic: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(formData);
      toast.success('Profile updated successfully');
      setIsEditing(false);
      loadProfile();
      loadUser();
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const cancelEditing = () => {
    setFormData(toForm(profile));
    setIsEditing(false);
  };

  if (!profile) {
    return (
      <Page narrow>
        <PageHeader title="Profile" />
        {failed
          ? <Card><p className="mb-4 text-ink-600">Your profile couldn't be loaded.</p><button type="button" onClick={loadProfile} className="btn btn-secondary">Try again</button></Card>
          : <SkeletonList count={2} />}
      </Page>
    );
  }

  return (
    <Page narrow>
      <PageHeader title="Profile" />

      <Card className="mb-6">
        <div className="flex flex-wrap items-center gap-5">
          <div className="relative">
            <Avatar user={{ ...profile, profilePic: formData.profilePic }} className="h-20 w-20 text-2xl" />
            {isEditing && (
              <label className="absolute -bottom-1 -right-1 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-neel-600 text-white transition focus-within:ring-4 focus-within:ring-neel-500/30 hover:bg-neel-700">
                <LuCamera aria-hidden="true" /><span className="sr-only">Change photo</span>
                <input type="file" accept="image/*" className="sr-only" onChange={handleImageChange} />
              </label>
            )}
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold leading-tight">{profile.name}</h2>
            <p className="mt-1 text-ink-500">{ROLE_LABELS[profile.role] || profile.role}, member since {formatDate(profile.createdAt, { month: 'long', year: 'numeric' })}</p>
            <div className="mt-2.5">{profile.isVerified ? <Badge tone="dhaan"><LuCheck />Verified</Badge> : <Badge tone="sarson">Not verified</Badge>}</div>
          </div>
          {!isEditing && <button type="button" onClick={() => setIsEditing(true)} className="btn btn-secondary"><LuPencil />Edit profile</button>}
        </div>
      </Card>

      <Card title="Your details">
        {isEditing ? (
          <form onSubmit={handleSubmit}>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Full name"><input type="text" className="input" autoComplete="name" required {...bind('name')} /></Field>
              <Field label="Email address"><input type="email" className="input" autoComplete="email" required {...bind('email')} /></Field>
              <Field label="Village"><input type="text" className="input" {...bind('village')} /></Field>
              <Field label="Address" className="sm:col-span-2"><textarea className="input" rows="3" {...bind('address')} /></Field>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={cancelEditing} className="btn btn-secondary">Cancel</button>
              <SubmitButton busy={saving} busyLabel="Saving">Save changes</SubmitButton>
            </div>
          </form>
        ) : (
          <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {[['Full name', profile.name], ['Phone number', profile.phone], ['Email address', profile.email], ['Village', profile.village], ['Address', profile.address]].map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-ink-500">{label}</dt>
                <dd className={`mt-0.5 break-words font-semibold ${value ? '' : 'text-ink-400'}`}>{value || 'Not provided'}</dd>
              </div>
            ))}
          </dl>
        )}
      </Card>
    </Page>
  );
};

export default Profile;
