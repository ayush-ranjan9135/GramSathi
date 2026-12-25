import React, { useState } from 'react';
import { motion } from 'motion/react';
import { LuEye, LuEyeOff } from 'react-icons/lu';
import { DUR, enter } from '../motion';

const PasswordInput = (props) => {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input type={visible ? 'text' : 'password'} className="input pr-12" required {...props} />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="icon-btn absolute inset-y-0 right-1 my-auto"
      >
        <motion.span key={visible} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={enter(DUR.hover)}>{visible ? <LuEyeOff /> : <LuEye />}</motion.span>
      </button>
    </div>
  );
};

export default PasswordInput;
