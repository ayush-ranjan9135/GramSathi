import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { register, verifyOTP } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import AuthShell from '../components/AuthShell';
import OtpInput, { showDevOtp } from '../components/OtpInput';
import PasswordInput from '../components/PasswordInput';
import { Field, Select, SubmitButton } from '../components/ui';

const LEVELS = [
  { label: 'Too short or simple', color: 'bg-ink-200' },
  { label: 'Weak', color: 'bg-laal-500' },
  { label: 'Fair', color: 'bg-sarson-400' },
  { label: 'Good', color: 'bg-neel-500' },
  { label: 'Strong', color: 'bg-dhaan-500' },
];

const strengthOf = (password) => [
  password.length >= 8,
  /[a-z]/.test(password) && /[A-Z]/.test(password),
  /\d/.test(password),
  /[^a-zA-Z\d]/.test(password),
].filter(Boolean).length;

const Register = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', password: '', confirmPassword: '', role: 'villager', village: '', address: ''
  });
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const { loginUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const bind = (field) => ({ value: formData[field], onChange: (e) => setFormData({ ...formData, [field]: e.target.value }) });
  const strength = strengthOf(formData.password);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (!agreedToTerms) {
      toast.error('Please agree to terms and conditions');
      return;
    }
    setLoading(true);
    try {
      const { data } = await register(formData);
      setStep(2);
      if (data.devMode && data.otp) showDevOtp(data.otp);
      else toast.success('OTP sent to your email address');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await verifyOTP({ email: formData.email, otp });
      toast.success('Account created successfully!');

      // Auto login after registration
      if (data.token && data.user) {
        loginUser(data.token, data.user);
        navigate('/dashboard');
      } else {
        navigate('/login');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  if (step === 2) {
    return (
      <AuthShell
        title="Check your email"
        description={<>Enter the 6-digit code sent to <strong className="font-semibold text-ink-800">{formData.email}</strong>. It works for 5 minutes.</>}
        footer={<button type="button" onClick={() => { setStep(1); setOtp(''); }} className="link">Use a different email</button>}
      >
        <form onSubmit={handleVerify} className="space-y-5">
          <Field label="Verification code"><OtpInput value={otp} onChange={setOtp} /></Field>
          <SubmitButton busy={loading} busyLabel="Verifying" className="btn-primary btn-lg w-full">Verify and continue</SubmitButton>
        </form>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Create your account"
      description="We'll email you a code to confirm it's you."
      footer={<>Already have an account? <Link to="/login" className="link">Log in</Link></>}
    >
      <form onSubmit={handleRegister} className="space-y-5">
        <Field label="Full name"><input type="text" className="input" autoComplete="name" required {...bind('name')} /></Field>
        <Field label="Email address"><input type="email" className="input" autoComplete="email" required {...bind('email')} /></Field>
        <Field label="Phone number (optional)"><input type="tel" className="input" autoComplete="tel" {...bind('phone')} /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="I am a">
            <Select options={[{ value: 'villager', label: 'Villager' }, { value: 'admin', label: 'Admin' }, { value: 'worker', label: 'Worker' }]} {...bind('role')} />
          </Field>
          <Field label="Village"><input type="text" className="input" {...bind('village')} /></Field>
        </div>
        <div>
          <Field label="Password"><PasswordInput autoComplete="new-password" {...bind('password')} /></Field>
          {formData.password && (
            <div className="mt-2.5" aria-live="polite">
              <div className="flex gap-1.5">
                {[1, 2, 3, 4].map((level) => (
                  <span key={level} className={`h-1.5 flex-1 rounded-full transition-colors ${level <= strength ? LEVELS[strength].color : 'bg-ink-200'}`} />
                ))}
              </div>
              <p className="mt-1.5 text-[13px] text-ink-600">Password strength: {LEVELS[strength].label.toLowerCase()}</p>
            </div>
          )}
        </div>
        <Field label="Confirm password"><PasswordInput autoComplete="new-password" {...bind('confirmPassword')} /></Field>
        <label className="flex cursor-pointer items-center gap-3 text-[15px] text-ink-700">
          <input type="checkbox" className="h-5 w-5 accent-neel-600" checked={agreedToTerms} onChange={(e) => setAgreedToTerms(e.target.checked)} />
          I agree to the terms and conditions
        </label>
        <SubmitButton busy={loading} busyLabel="Creating account" className="btn-primary btn-lg w-full">Create account</SubmitButton>
      </form>
    </AuthShell>
  );
};

export default Register;
