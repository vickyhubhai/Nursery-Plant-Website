const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

export function ArrowUpRight(props) {
  return (
    <svg {...base} {...props}>
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

export function ArrowRight(props) {
  return (
    <svg {...base} {...props}>
      <path d="M4 12h16M14 6l6 6-6 6" />
    </svg>
  );
}

export function ArrowLeft(props) {
  return (
    <svg {...base} {...props}>
      <path d="M20 12H4M10 6l-6 6 6 6" />
    </svg>
  );
}

export function ArrowDown(props) {
  return (
    <svg {...base} {...props}>
      <path d="M12 4v16M6 14l6 6 6-6" />
    </svg>
  );
}

export function ArrowUp(props) {
  return (
    <svg {...base} {...props}>
      <path d="M12 20V4M6 10l6-6 6 6" />
    </svg>
  );
}

export function LeafIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="M5 19C4 12 8 5 19 4c.7 8.5-4 14-12 13" />
      <path d="M4.5 19.5C7 15 10 11.5 15 9" />
    </svg>
  );
}

export function SunIcon(props) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="3.6" />
      <path d="M12 2.5v2.2M12 19.3v2.2M4.3 4.3l1.6 1.6M18.1 18.1l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.3 19.7l1.6-1.6M18.1 5.9l1.6-1.6" />
    </svg>
  );
}

export function DropIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="M12 3.2s5.7 6 5.7 10.1A5.7 5.7 0 0 1 12 19a5.7 5.7 0 0 1-5.7-5.7C6.3 9.2 12 3.2 12 3.2Z" />
      <path d="M9.5 13.7a2.6 2.6 0 0 0 2.6 2.6" />
    </svg>
  );
}

export function RootsIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="M12 3v8M12 7c-2.2 0-4-1.8-4-4M12 9c2.2 0 4-1.8 4-4M12 11v4M12 15c-2 0-3.5 1.4-3.5 3.3M12 15c2.8 0 4.5 1.3 4.5 3.5M12 19v2.2" />
      <circle cx="8" cy="20.2" r=".9" />
      <circle cx="16.5" cy="20.4" r=".9" />
    </svg>
  );
}

export function CareIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="M12 20.5S4.5 16 4.5 10.2A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.5 2.8c0 5.8-7.5 10.3-7.5 10.3Z" />
      <path d="M12 7.4C11 4.8 12.7 2.9 15 3c0 2.3-1.2 3.8-3 4.4" />
    </svg>
  );
}

export function HomeIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="M3.5 10.5 12 3.3l8.5 7.2V20a.8.8 0 0 1-.8.8H4.3a.8.8 0 0 1-.8-.8v-9.5Z" />
      <path d="M9 20.8v-6.4h6v6.4M9 10.5c0-1.7 1.3-3 3-3s3 1.3 3 3" />
    </svg>
  );
}

export function SproutIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="M12 21V11M12 12C12 8 9.2 5.4 5 5.4c0 4.4 3 7.2 7 7.2M12 14c0-3.4 2.8-5.8 6.6-5.8 0 3.9-2.6 6.4-6.6 6.4" />
      <path d="M7.5 21h9" />
    </svg>
  );
}

export function ScissorsIcon(props) {
  return (
    <svg {...base} {...props}>
      <circle cx="6" cy="18" r="2.5" />
      <circle cx="6" cy="6" r="2.5" />
      <path d="M8.1 7.4 20 18.5M20 5.5 8.1 16.6" />
    </svg>
  );
}

export function MenuIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="M3.5 8.5h17M3.5 15.5h17" />
    </svg>
  );
}

export function CloseIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="M5 5 19 19M19 5 5 19" />
    </svg>
  );
}

export function PlusIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function MinusIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="M5 12h14" />
    </svg>
  );
}

export function CheckIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="m4.5 12.5 5 5 10-11" />
    </svg>
  );
}

export function MailIcon(props) {
  return (
    <svg {...base} {...props}>
      <rect x="3" y="5.5" width="18" height="13" rx="1.5" />
      <path d="m3.8 6.5 8.2 6 8.2-6" />
    </svg>
  );
}

export function SearchIcon(props) {
  return (
    <svg {...base} {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  );
}

export function PhoneIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="M5.5 4.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a1.5 1.5 0 0 1-1.6 1.5A15.5 15.5 0 0 1 4 6.1 1.5 1.5 0 0 1 5.5 4.5Z" />
    </svg>
  );
}

export function InstagramIcon(props) {
  return (
    <svg {...base} {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.6" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r=".8" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function PinterestIcon(props) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.7 20.2c.9-2.4 1.6-5 2-6.4M8.8 10.2c0-2.3 1.7-4.2 4.1-4.2 2.3 0 3.9 1.5 3.9 3.6 0 2.6-1.4 4.6-3.2 4.6-1.1 0-1.9-.9-1.6-2" />
    </svg>
  );
}

export function QuoteMark(props) {
  return (
    <svg viewBox="0 0 48 32" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M0 32V20.2C0 8.9 6.6 1.7 17.8 0l1.7 4.2c-6.3 2-9.8 6.2-10.2 11h8.4V32H0Zm28.3 0V20.2C28.3 8.9 34.9 1.7 46.1 0L48 4.2c-6.4 2-9.9 6.2-10.3 11h8.4V32H28.3Z" />
    </svg>
  );
}

export function featureIcon(name) {
  const map = { leaf: LeafIcon, roots: RootsIcon, care: CareIcon, home: HomeIcon };
  return map[name];
}
