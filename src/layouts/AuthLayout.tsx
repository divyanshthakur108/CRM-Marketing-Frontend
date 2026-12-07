import { Outlet } from 'react-router-dom';

export function AuthLayout() {
  return (
    <div className="min-h-screen w-full bg-white text-[#171717] relative overflow-hidden flex flex-col justify-between p-4 sm:p-6 md:p-8 font-sans antialiased">
      <div aria-hidden="true" className="absolute inset-0 bg-grid-soft opacity-70 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)] pointer-events-none" />
      <div aria-hidden="true" className="absolute -top-24 left-1/3 w-[480px] h-[360px] rounded-full bg-[radial-gradient(circle,rgba(0,112,243,0.12),transparent_70%)] blur-2xl pointer-events-none" />
      <div aria-hidden="true" className="absolute bottom-0 right-1/4 w-[480px] h-[360px] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.14),transparent_70%)] blur-2xl pointer-events-none" />
      {/* Top Header Placeholder */}
      <div className="w-full h-4 sm:h-8" />

      {/* Centered Auth Card Container */}
      <main className="relative z-10 page-enter w-full max-w-[420px] mx-auto my-auto py-4">
        <div className="bg-white/90 backdrop-blur border border-[#EBEBEB] rounded-2xl p-6 sm:p-8 shadow-[0_20px_60px_-30px_rgba(23,23,23,0.2)]">
          <Outlet />
        </div>
      </main>

      {/* Verified Footer */}
      <footer className="w-full text-center py-6 text-[12px] text-[#737373]">
        RealCRM &middot; Real Estate Marketing &amp; Automation Platform
      </footer>
    </div>
  );
}
