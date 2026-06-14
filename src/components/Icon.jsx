const PATHS = {
  scale: 'M12 3v18M7 21h10M5 7h14M12 5l-5 1m5-1l5 1M6 7l-3 6a3 3 0 006 0L6 7zm12 0l-3 6a3 3 0 006 0l-3-6z',
  gavel: 'M14 3l7 7-3 3-7-7 3-3zM7 10l7 7-3 3-7-7 3-3zM10 14l-7 7M5 21h8',
  doc: 'M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5zM14 3v5h5M9 13h6M9 17h6',
  briefcase: 'M3 8h18v11a1 1 0 01-1 1H4a1 1 0 01-1-1V8zM8 8V6a2 2 0 012-2h4a2 2 0 012 2v2M3 13h18',
  heart: 'M12 21s-7-4.5-9.5-9A4.5 4.5 0 0112 6a4.5 4.5 0 019.5 6c-2.5 4.5-9.5 9-9.5 9z',
  globe: 'M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c2.5 2.5 2.5 15 0 18M12 3c-2.5 2.5-2.5 15 0 18',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM5 20a7 7 0 0114 0',
  shield: 'M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3zM9 12l2 2 4-4',
  check: 'M5 12l4 4 10-10',
  phone: 'M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012 4.2 2 2 0 014 2h3a2 2 0 012 1.7c.1.9.3 1.8.6 2.6a2 2 0 01-.5 2.1L8 9.6a16 16 0 006 6l1.2-1.1a2 2 0 012.1-.5c.8.3 1.7.5 2.6.6a2 2 0 011.7 2z',
  mail: 'M4 4h16a1 1 0 011 1v14a1 1 0 01-1 1H4a1 1 0 01-1-1V5a1 1 0 011-1zM3 6l9 7 9-7',
  pin: 'M12 21s-7-5.2-7-11a7 7 0 0114 0c0 5.8-7 11-7 11zM12 13a3 3 0 100-6 3 3 0 000 6z',
  clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2',
}

export default function Icon({ name, size = 24, stroke = 1.6, ...rest }) {
  if (name === 'quote') {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} {...rest}>
        <path fill="currentColor" d="M7 7H4a4 4 0 00-1 8c0 .5 0 2-1 3 3 0 6-2 6-6V7zm12 0h-3a4 4 0 00-1 8c0 .5 0 2-1 3 3 0 6-2 6-6V7z" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...rest}>
      <path fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" d={PATHS[name]} />
    </svg>
  )
}
