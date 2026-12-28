import Link from "next/link";

const REDIRECT_SCRIPT = `(function(){try{var locales=["en","zh-TW","ja"];var saved=localStorage.getItem("locale");var nav=(navigator.language||"").toLowerCase();var pick=locales.indexOf(saved)>=0?saved:(nav.indexOf("ja")===0?"ja":nav.indexOf("en")===0?"en":"zh-TW");location.replace("/"+pick);}catch(e){location.replace("/zh-TW");}})();`;

export default function RootPage() {
  return (
    <html lang="zh-Hant" className="dark h-full antialiased">
      <body className="min-h-full bg-[#071018] font-sans text-slate-100">
        <script dangerouslySetInnerHTML={{ __html: REDIRECT_SCRIPT }} />
        <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
          <p className="text-sm text-teal-100/80">JICA Volunteer Flows</p>
          <nav className="flex flex-wrap items-center justify-center gap-3 text-sm">
            <Link className="text-teal-200 underline underline-offset-4" href="/en" hrefLang="en">
              English
            </Link>
            <Link className="text-teal-200 underline underline-offset-4" href="/zh-TW" hrefLang="zh-Hant">
              繁體中文
            </Link>
            <Link className="text-teal-200 underline underline-offset-4" href="/ja" hrefLang="ja">
              日本語
            </Link>
          </nav>
        </main>
      </body>
    </html>
  );
}
