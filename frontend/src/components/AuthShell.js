import React from 'react';
import { Link } from 'react-router-dom';
import Brand from './Brand';
import VillageScene from './VillageScene';

/** Shared frame for login, registration and password reset. */
const AuthShell = ({ title, description, children, footer }) => (
  <div className="grid min-h-screen bg-white lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <aside className="relative hidden overflow-hidden bg-neel-800 lg:block">
      <div className="sticky top-0 flex h-screen flex-col p-10 xl:p-14">
        <Link to="/" aria-label="GramSathi home" className="self-start"><Brand light /></Link>
        <p className="mt-[6vh] max-w-md font-display text-[40px] font-bold leading-[1.08] tracking-[-0.02em] text-white xl:text-[48px]">
          Your panchayat's work, in one place.
        </p>
        <VillageScene flowing className="mt-auto max-h-[56vh] w-full" />
      </div>
    </aside>
    <main className="flex flex-col px-5 py-6 sm:px-10">
      <Link to="/" aria-label="GramSathi home" className="self-start lg:hidden"><Brand /></Link>
      <div className="mx-auto my-auto w-full max-w-[440px] animate-rise-in py-10">
        <h1 className="text-[36px] font-bold leading-tight tracking-[-0.015em]">{title}</h1>
        <p className="mt-1.5 text-ink-500">{description}</p>
        <div className="mt-8">{children}</div>
        {footer && <p className="mt-7 text-center text-ink-600">{footer}</p>}
      </div>
    </main>
  </div>
);

export default AuthShell;
