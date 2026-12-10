import Image from "next/image";
import Link from "next/link";
import mark from "../../public/logo-mark.jpg";
import { PageTransition } from "./page-transition";

export function AuthCard({
  title,
  subtitle,
  footer,
  children,
}: {
  title: string;
  subtitle: string;
  footer: { text: string; link: string; href: string };
  children: React.ReactNode;
}) {
  return (
    <PageTransition>
      <div className="relative isolate flex min-h-[calc(100dvh-4rem)] items-start justify-center overflow-hidden px-4 py-10 sm:items-center sm:py-16">
        <Backdrop />
        <div className="w-full max-w-md animate-fade-up rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-[0_30px_80px_-30px_rgba(29,42,58,0.35)] ring-1 ring-line/60 backdrop-blur-xl sm:p-9">
          <div className="mb-7 text-center">
            <div className="mx-auto mb-5 w-fit animate-float">
              <div className="mirror-shine rounded-2xl bg-white p-2 shadow-[0_12px_30px_-14px_rgba(138,116,20,0.6)] ring-1 ring-gold/15">
                <Image src={mark} alt="" className="h-14 w-auto" />
              </div>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-[1.7rem]">{title}</h1>
            <p className="mt-1.5 text-sm text-steel">{subtitle}</p>
          </div>
          {children}
          <p className="mt-6 text-center text-sm text-steel">
            {footer.text}{" "}
            <Link href={footer.href} className="font-semibold text-gold-dark underline-offset-4 hover:underline">
              {footer.link}
            </Link>
          </p>
        </div>
      </div>
    </PageTransition>
  );
}

/** Moving gold light behind the card. */
export function Backdrop() {
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-gold-soft/70 via-white to-white">
      <div className="dot-grid absolute inset-0 opacity-70" />
      <div className="absolute -left-24 top-10 h-80 w-80 animate-blob rounded-full bg-gold-light/30 blur-3xl" />
      <div className="absolute -right-20 top-1/3 h-96 w-96 animate-blob rounded-full bg-sky-200/40 blur-3xl [animation-delay:-7s]" />
      <div className="absolute bottom-0 left-1/3 h-72 w-72 animate-blob rounded-full bg-gold-soft blur-3xl [animation-delay:-13s]" />
    </div>
  );
}
