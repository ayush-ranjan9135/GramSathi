import React, { useState } from 'react';
import { LuEye, LuEyeOff } from 'react-icons/lu';

const PasswordInput = (props) => {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input type={visible ? 'text' : 'password'} className="input pr-12" required {...props} />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="icon-btn absolute right-1 top-1/2 -translate-y-1/2"
      >
        {visible ? <LuEyeOff /> : <LuEye />}
      </button>
    </div>
  );
};

export default PasswordInput;
