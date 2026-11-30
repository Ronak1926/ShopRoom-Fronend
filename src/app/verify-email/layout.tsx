import { Providers } from "@/store/Providers";

// The sign-in state store is only needed on this route, so it is no longer part of every page's JavaScript.
export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <Providers>{children}</Providers>;
}
