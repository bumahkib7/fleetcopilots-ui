import Image from "next/image";
import { TruckIcon } from "@/components/auth/truck-icon";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-background">
      {/* Left side: Form content */}
      <div className="flex w-full flex-col justify-center px-4 sm:px-6 md:px-8 lg:w-1/2 xl:w-5/12 border-r bg-background/50 backdrop-blur-3xl z-10 relative">
        <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
          {children}
        </div>
      </div>

      {/* Right side: Dynamic background */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-7/12 relative items-center justify-center bg-slate-950">
        <Image
          src="/assets/images/login-bg.png"
          alt="Logistics Command Center"
          fill
          className="object-cover opacity-60 mix-blend-luminosity"
          priority
        />
        {/* Subtle gradient overlay to blend image nicely */}
        <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/50 to-transparent" />

        {/* Callout / Branding on the image side */}
        <div className="relative z-10 p-12 text-center max-w-2xl text-white">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-2xl shadow-primary/20">
              <TruckIcon className="size-8" />
            </div>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl text-white drop-shadow-[0_0_15px_rgba(0,0,0,0.5)]">
            FleetCopilots
          </h1>
          <p className="mt-6 text-xl leading-8 text-neutral-300 drop-shadow-md font-medium tracking-wide">
            The next-generation logistics command center.
          </p>
        </div>
      </div>
    </div>
  );
}
