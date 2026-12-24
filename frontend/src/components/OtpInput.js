import React, { useState } from 'react';
import { motion } from 'motion/react';
import { toast } from 'react-toastify';
import { SPRING } from '../motion';

/** When email is not configured the API returns the code so registration still works in development. */
export const showDevOtp = (otp) => toast.info(`Your OTP: ${otp}`, { autoClose: 15000, position: 'top-center' });

const LENGTH = 6;

/** One real input, so pasting and phone autofill keep working, drawn as six boxes. `correct` turns them green in turn. */
const OtpInput = ({ value, onChange, correct = false }) => {
  const [focused, setFocused] = useState(false);
  return (
    <span className="group relative block">
      <input
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        title="Enter all 6 digits"
        required
        autoFocus
        readOnly={correct}
        className="peer absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
        value={value}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onSelect={(e) => {
          // The boxes have no caret, so typing always continues at the end
          const end = e.target.value.length;
          if (e.target.selectionStart === e.target.selectionEnd && e.target.selectionEnd !== end) e.target.setSelectionRange(end, end);
        }}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, LENGTH))}
      />
      <span className="grid grid-cols-6 gap-2 sm:gap-2.5" aria-hidden="true">
        {Array.from({ length: LENGTH }, (_, index) => {
          const digit = value[index];
          const current = focused && !correct && index === Math.min(value.length, LENGTH - 1);
          return (
            <span
              key={index}
              style={{ transitionDelay: correct ? `${index * 45}ms` : '0ms' }}
              className={`flex h-14 items-center justify-center rounded-lg border font-display text-3xl font-semibold transition duration-hover ease-enter ${
                correct ? 'border-dhaan-500 bg-dhaan-50 text-dhaan-700'
                  : current ? 'border-neel-500 bg-white ring-4 ring-neel-500/15'
                    : digit ? 'border-ink-400 bg-white' : 'border-ink-300 bg-white'
              }`}
            >
              {digit
                ? <motion.span key={`${index}${digit}`} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...SPRING, delay: 0 }}>{digit}</motion.span>
                : <span className="text-ink-200">0</span>}
            </span>
          );
        })}
      </span>
    </span>
  );
};

export default OtpInput;
