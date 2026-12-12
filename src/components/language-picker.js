"use client";

import { useEffect, useId, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { LuCheck } from 'react-icons/lu';

const languages = [
  { locale: 'en', label: 'English', country: 'us' },
  { locale: 'vi', label: 'Tiếng Việt', country: 'vi' },
];
function Flag({ country }) {
  return <Image className="language-flag" src={`/flags/${country}.svg`} width={24} height={16} alt="" aria-hidden="true" />;
}

export default function LanguagePicker({ locale, path }) {
  const [open, setOpen] = useState(false);
  const container = useRef(null), trigger = useRef(null), panel = useRef(null);
  const panelId = useId();
  const selected = languages.find(language => language.locale === locale);
  const label = locale === 'vi' ? 'Chọn ngôn ngữ' : 'Choose language';

  useEffect(() => {
    if (!open) return;
    const current = container.current;
    const dismiss = event => {
      if (!current.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', dismiss);
    panel.current?.querySelector('[aria-current="true"]')?.focus();
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);

  function navigateOptions(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      trigger.current?.focus();
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const links = [...panel.current.querySelectorAll('a')];
    const index = links.indexOf(document.activeElement);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? links.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
    links[next]?.focus();
  }

  return <div className="language-picker" ref={container} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }}>
    <button className="language-trigger" type="button" ref={trigger} aria-label={`${label}: ${selected.label}`} aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(value => !value)} onKeyDown={event => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        setOpen(true);
      }
      if (event.key === 'Escape') setOpen(false);
    }}>
      <Flag country={selected.country} />
    </button>
    {open && <nav id={panelId} className="language-popover" aria-label={label} ref={panel} onKeyDown={navigateOptions}>
      {languages.map(language => <Link key={language.locale} href={`/${language.locale}${path}`} lang={language.locale} hrefLang={language.locale} aria-current={language.locale === locale ? 'true' : undefined} onClick={() => setOpen(false)}>
        <Flag country={language.country} /><span>{language.label}</span>{language.locale === locale && <LuCheck aria-hidden="true" size={18} />}
      </Link>)}
    </nav>}
  </div>;
}
