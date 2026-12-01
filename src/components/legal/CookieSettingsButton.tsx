"use client";

export function CookieSettingsButton({ label = "Open cookie settings" }: { label?: string }) {
  return (
    <button
      type="button"
      className="btn btn-ghost"
      onClick={() => window.dispatchEvent(new Event("cp:open-cookie-settings"))}
    >
      {label}
    </button>
  );
}

export default CookieSettingsButton;
