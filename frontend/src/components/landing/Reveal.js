import React, { useEffect, useRef } from 'react';

/** Fades content up the first time it scrolls into view. Visible by default if observers are unavailable. */
const Reveal = ({ as: Tag = 'div', delay = 0, className = '', children, ...rest }) => {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    if (!('IntersectionObserver' in window)) return undefined;
    node.classList.add('reveal');
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      node.classList.add('is-visible');
      observer.disconnect();
    }, { threshold: 0.12 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={className} style={{ '--reveal-delay': `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  );
};

export default Reveal;
