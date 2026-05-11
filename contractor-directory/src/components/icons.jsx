export function SidebarIcon({ type }) {
  if (type === "projects") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 20V7h7v13" />
        <path d="M11 20V10h9v10" />
        <path d="M7 10h1.8" />
        <path d="M7 13.5h1.8" />
        <path d="M7 17h1.8" />
        <path d="M14 13h2" />
        <path d="M14 16.5h2" />
      </svg>
    );
  }

  if (type === "sections") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 4.5h12v15H6z" />
        <path d="M9 9h7" />
        <path d="M9 13h4" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 5h5v5H5z" />
      <path d="M14 4h5v5h-5z" />
      <path d="M5 14h5v5H5z" />
      <path d="M14 14h5v5h-5z" />
    </svg>
  );
}

export function BookmarkIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 4.5h10a2 2 0 0 1 2 2v14L12 16l-7 4.5v-14a2 2 0 0 1 2-2Z" />
    </svg>
  );
}

export function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 11.5 12 5l8 6.5" />
      <path d="M6.5 10.5V20h11v-9.5" />
      <path d="M10 20v-5h4v5" />
    </svg>
  );
}

export function PaperPlaneIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 12 20 4l-5 16-3.2-6.2L4 12Z" />
      <path d="M11.8 13.8 20 4" />
    </svg>
  );
}

export function PortalIcon() {
  return (
    <svg className="portal-icon" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M8 15.8 15.8 8" />
      <path d="M10.2 8h5.6v5.6" />
    </svg>
  );
}

export function CheckboxMark() {
  return (
    <svg width="34" height="34" viewBox="0 0 95 95" aria-hidden="true">
      <rect x="30" y="20" width="50" height="50" />
      <g transform="translate(0,-952.36222)">
        <path
          d="m 56,963 c -102,122 6,9 7,9 17,-5 -66,69 -38,52 122,-77 -7,14 18,4 29,-11 45,-43 23,-4"
          className="path1"
        />
      </g>
    </svg>
  );
}

export function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8.2" r="3.6" />
      <path d="M5.4 20.2c.9-4.3 3.2-6.5 6.6-6.5s5.7 2.2 6.6 6.5H5.4Z" />
    </svg>
  );
}

export function LocationIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 22s7-6.4 7-13A7 7 0 0 0 5 9c0 6.6 7 13 7 13Z" />
      <circle cx="12" cy="9" r="2.8" />
    </svg>
  );
}

export function TeamIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="7" r="3.2" />
      <circle cx="5.8" cy="9.2" r="2.4" />
      <circle cx="18.2" cy="9.2" r="2.4" />
      <path d="M7.5 20c.9-3.8 2.4-5.7 4.5-5.7s3.6 1.9 4.5 5.7" />
      <path d="M2.8 17.4c.7-2.5 1.8-3.8 3.2-3.8 1 0 1.9.5 2.6 1.6" />
      <path d="M21.2 17.4c-.7-2.5-1.8-3.8-3.2-3.8-1 0-1.9.5-2.6 1.6" />
    </svg>
  );
}

export function GlobeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17" />
      <path d="M12 3.5c2.2 2.4 3.3 5.2 3.3 8.5s-1.1 6.1-3.3 8.5" />
      <path d="M12 3.5C9.8 5.9 8.7 8.7 8.7 12s1.1 6.1 3.3 8.5" />
    </svg>
  );
}

export function FilterIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 6h16" />
      <path d="M7 12h10" />
      <path d="M10 18h4" />
    </svg>
  );
}

export function DeleteIconButton({ onClick }) {
  return (
    <button type="button" className="delete-icon-button" onClick={onClick}>
      <svg className="svgIcon" viewBox="0 0 448 512" aria-hidden="true">
        <path d="M135.2 17.7 128 32H32C14.3 32 0 46.3 0 64s14.3 32 32 32h384c17.7 0 32-14.3 32-32s-14.3-32-32-32h-96l-7.2-14.3C307.4 6.8 296.3 0 284.2 0H163.8c-12.1 0-23.2 6.8-28.6 17.7ZM416 128H32l21.2 339c1.6 25.3 22.6 45 47.9 45h245.8c25.3 0 46.3-19.7 47.9-45L416 128Z" />
      </svg>
    </button>
  );
}
