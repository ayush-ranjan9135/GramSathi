import React, { useState, useEffect, useContext } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { toast } from 'react-toastify';
import { LuCamera, LuCheck, LuPencil } from 'react-icons/lu';
import { getProfile, updateProfile } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { Avatar } from '../components/Sidebar';
import { Badge, Button, Card, ErrorState, Field, Page, PageHeader, Skeleton, SubmitButton } from '../components/ui';
import { Form, LoadSwap, SPRING, enter, leave, useSave } from '../motion';
import { formatDate, ROLE_LABELS } from '../utils/format';

const toForm = (profile) => ({
  name: profile.name || '',
  email: profile.email || '',
  village: profile.village || '',
  address: profile.address || '',
  profilePic: profile.profilePic || '',
});

const ProfileSkeleton = () => (
  <>
    <div className="card mb-6 flex items-center gap-5 p-5 sm:p-6">
      <Skeleton className="h-20 w-20 shrink-0 rounded-full" />
      <div className="flex-1"><Skeleton className="h-7 w-44" /><Skeleton className="mt-2 h-4 w-60 max-w-full" /><Skeleton className="mt-3 h-5 w-20" /></div>
    </div>
    <div className="card">
      <div className="flex h-[60px] items-center border-b border-ink-100 px-5 sm:px-6"><Skeleton className="h-6 w-32" /></div>
      <div className="grid gap-x-8 gap-y-6 p-5 sm:grid-cols-2 sm:p-6">{[1, 2, 3, 4, 5].map((n) => <Skeleton key={n} className="h-[46px] w-40" />)}</div>
    </div>
  </>
);

const Profile = () => {
  const { loadUser } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [failed, setFailed] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const { status, run, reset } = useSave();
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

  const handleSubmit = () => run(() => updateProfile(formData), {
    success: 'Profile updated successfully',
    failure: 'Failed to update profile',
    saved: () => { loadProfile(); loadUser(); },
    after: () => { reset(); setIsEditing(false); },
  });

  const cancelEditing = () => {
    setFormData(toForm(profile));
    setIsEditing(false);
  };

  const content = () => (
    <>
      <Card className="mb-6">
        <div className="flex flex-wrap items-center gap-5">
          <div className="relative">
            <Avatar user={{ ...profile, profilePic: formData.profilePic }} className="h-20 w-20 text-2xl" />
            <AnimatePresence>
              {isEditing && (
              <motion.label key="camera" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0, transition: leave() }} transition={SPRING} className="absolute -bottom-1 -right-1 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-neel-600 text-white transition-colors duration-hover focus-within:ring-4 focus-within:ring-neel-500/30 hover:bg-neel-700">
                <LuCamera aria-hidden="true" /><span className="sr-only">Change photo</span>
                <input type="file" accept="image/*" className="sr-only" onChange={handleImageChange} />
              </motion.label>
            )}
            </AnimatePresence>
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold leading-tight">{profile.name}</h2>
            <p className="mt-1 text-ink-500">{ROLE_LABELS[profile.role] || profile.role}, member since {formatDate(profile.createdAt, { month: 'long', year: 'numeric' })}</p>
            <div className="mt-2.5">{profile.isVerified ? <Badge tone="dhaan"><LuCheck />Verified</Badge> : <Badge tone="sarson">Not verified</Badge>}</div>
          </div>
          <Button variant="secondary" onClick={() => setIsEditing(true)} className={isEditing ? 'invisible opacity-0' : ''}><LuPencil />Edit profile</Button>
        </div>
      </Card>

      <Card title="Your details">
        <motion.div key={isEditing} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={enter()}>
          {isEditing ? (
            <Form onSubmit={handleSubmit}>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Full name"><input type="text" className="input" autoComplete="name" required {...bind('name')} /></Field>
                <Field label="Email address"><input type="email" className="input" autoComplete="email" required {...bind('email')} /></Field>
                <Field label="Village"><input type="text" className="input" {...bind('village')} /></Field>
                <Field label="Address" className="sm:col-span-2"><textarea className="input" rows="3" {...bind('address')} /></Field>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <Button variant="secondary" onClick={cancelEditing}>Cancel</Button>
                <SubmitButton status={status} busyLabel="Saving">Save changes</SubmitButton>
              </div>
            </Form>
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
        </motion.div>
      </Card>
    </>
  );

  if (failed && !profile) {
    return (
      <Page narrow>
        <PageHeader title="Profile" />
        <ErrorState what="your profile" onRetry={loadProfile} />
      </Page>
    );
  }

  return (
    <Page narrow>
      <PageHeader title="Profile" />
      <LoadSwap loading={!profile} skeleton={<ProfileSkeleton />}>{profile && content()}</LoadSwap>
    </Page>
  );
};

export default Profile;
