import logoMark from '@/assets/images/logo-mark-on-dark.webp';

/** SK Labs lockup. */
export function Logo() {
  return (
    <span className="flex items-center gap-3">
      <img src={logoMark} alt="" width={272} height={200} className="h-11 w-auto" />
      <span className="leading-none">
        <span className="font-title block text-[1.35rem] text-white">SK Labs</span>
        <span className="mt-1 block text-[0.78rem] font-medium text-text-soft">Skills &amp; Knowledge Labs</span>
      </span>
    </span>
  );
}
