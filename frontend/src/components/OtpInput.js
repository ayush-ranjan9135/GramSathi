import React from 'react';
import { toast } from 'react-toastify';

/** When email is not configured the API returns the code so registration still works in development. */
export const showDevOtp = (otp) => toast.info(`Your OTP: ${otp}`, { autoClose: 15000, position: 'top-center' });

const OtpInput = ({ value, onChange }) => (
  <input
    type="text"
    inputMode="numeric"
    autoComplete="one-time-code"
    maxLength="6"
    placeholder="000000"
    required
    autoFocus
    className="input py-3 text-center font-display text-3xl font-semibold tracking-[0.35em]"
    value={value}
    onChange={(e) => onChange(e.target.value)}
  />
);

export default OtpInput;
