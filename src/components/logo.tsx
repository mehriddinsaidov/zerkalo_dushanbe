import Image from "next/image";
import Link from "next/link";
import mark from "../../public/logo-mark.jpg";

export function Logo({ href, tagline, label }: { href: string; tagline: string; label: string }) {
  return (
    <Link href={href} className="group flex min-w-0 items-center gap-2 sm:gap-2.5" aria-label={label}>
      <Image src={mark} alt="" priority className="h-10 w-auto shrink-0 transition-transform duration-500 ease-out group-hover:-rotate-6 group-hover:scale-110 sm:h-11" />
      <span className="min-w-0 whitespace-nowrap leading-tight">
        <span className="block text-[15px] font-extrabold uppercase tracking-wide text-gold sm:text-[17px]">
          Zerkalo Dushanbe
        </span>
        <span className="block text-[10px] font-medium uppercase tracking-[0.1em] text-steel sm:text-[11px] sm:tracking-[0.12em]">
          {tagline}
        </span>
      </span>
    </Link>
  );
}
