import { Panda } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

type Props = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  imageSrc?: string;
  imageAlt?: string;
};

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=1600&q=80";

export function AuthLayout({
  title,
  subtitle,
  children,
  imageSrc = DEFAULT_IMAGE,
  imageAlt = "Panda Estacionamento",
}: Props) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col gap-6 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 font-semibold"
          >
            <div className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-md">
              <Panda className="size-4" />
            </div>
            <span className="text-lg">Panda Estacionamento</span>
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-sm">
            <div className="flex flex-col gap-2 text-center">
              <h1 className="text-2xl font-bold leading-tight">{title}</h1>
              {subtitle ? (
                <p className="text-muted-foreground text-sm text-balance">
                  {subtitle}
                </p>
              ) : null}
            </div>
            <div className="mt-6">{children}</div>
          </div>
        </div>
      </div>
      <div className="bg-muted relative hidden lg:block">
        <img
          src={imageSrc}
          alt={imageAlt}
          className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.3] dark:grayscale"
        />
      </div>
    </div>
  );
}
