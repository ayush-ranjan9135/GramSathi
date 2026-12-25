import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { register, verifyOTP } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import AuthShell from '../components/AuthShell';
import OtpInput, { showDevOtp } from '../components/OtpInput';
import PasswordInput from '../components/PasswordInput';
import { Field, Select, SubmitButton } from '../components/ui';
import { BarFill, Form, Slide, useSave } from '../motion';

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
  const { status, run, reset } = useSave();
  const [mismatch, setMismatch] = useState(false);
  const [termsMissing, setTermsMissing] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const { loginUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const bind = (field) => ({ value: formData[field], onChange: (e) => setFormData({ ...formData, [field]: e.target.value }) });
  const strength = strengthOf(formData.password);

  const handleRegister = () => {
    const different = formData.password !== formData.confirmPassword;
    setMismatch(different);
    setTermsMissing(!agreedToTerms);
    if (different || !agreedToTerms) return false;
    return run(() => register(formData), {
      failure: (error) => error.response?.data?.message || 'Registration failed',
      saved: ({ data }) => {
        if (data.devMode && data.otp) showDevOtp(data.otp);
        else toast.success('OTP sent to your email address');
      },
      after: () => { reset(); setStep(2); },
    });
  };

  const handleVerify = () => run(() => verifyOTP({ email: formData.email, otp }), {
    success: 'Account created successfully!',
    failure: (error) => error.response?.data?.message || 'Verification failed',
    after: ({ data }) => {
      // Auto login after registration
      if (data.token && data.user) {
        loginUser(data.token, data.user);
        navigate('/dashboard');
      } else {
        navigate('/login');
      }
    },
    surviveUnmount: true,
  });

  if (step === 2) {
    return (
      <AuthShell
        key="verify"
        title="Check your email"
        description={<>Enter the 6-digit code sent to <strong className="font-semibold text-ink-800">{formData.email}</strong>. It works for 5 minutes.</>}
        footer={<button type="button" onClick={() => { setStep(1); setOtp(''); }} className="link">Use a different email</button>}
      >
        <Form onSubmit={handleVerify} className="space-y-5">
          <Field label="Verification code"><OtpInput value={otp} onChange={setOtp} correct={status === 'done'} /></Field>
          <SubmitButton status={status} busyLabel="Verifying" size="lg" className="w-full">Verify and continue</SubmitButton>
        </Form>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      key="details"
      title="Create your account"
      description="We'll email you a code to confirm it's you."
      footer={<>Already have an account? <Link to="/login" className="link">Log in</Link></>}
    >
      <Form onSubmit={handleRegister} className="space-y-5">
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
          <Slide show={Boolean(formData.password)}>
            <div className="pt-2.5" aria-live="polite">
              <div className="flex gap-1.5">
                {[1, 2, 3, 4].map((level) => (
                  <span key={level} className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-200">
                    <BarFill percent={level <= strength ? 100 : 0} tone={LEVELS[strength].color} />
                  </span>
                ))}
              </div>
              <p className="mt-1.5 text-[13px] text-ink-600">Password strength: {LEVELS[strength].label.toLowerCase()}</p>
            </div>
          </Slide>
        </div>
        <Field label="Confirm password" error={mismatch && formData.password !== formData.confirmPassword ? 'Passwords do not match' : ''}><PasswordInput autoComplete="new-password" {...bind('confirmPassword')} /></Field>
        <div>
          <label className="flex cursor-pointer items-center gap-3 text-[15px] text-ink-700">
            <input type="checkbox" className="h-5 w-5 accent-neel-600" checked={agreedToTerms} onChange={(e) => setAgreedToTerms(e.target.checked)} />
            I agree to the terms and conditions
          </label>
          <Slide show={termsMissing && !agreedToTerms}><p role="alert" className="pt-1.5 text-[13px] font-medium text-laal-600">Please agree to terms and conditions</p></Slide>
        </div>
        <SubmitButton status={status} busyLabel="Creating account" size="lg" className="w-full">Create account</SubmitButton>
      </Form>
    </AuthShell>
  );
};

export default Register;
