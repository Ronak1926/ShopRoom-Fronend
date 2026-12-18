import LoginClient from "@/app/customer/login/_components/LoginClient";

// The shopkeeper side of the shared sign-in screen, as a static page of its own (see /customer/login).
export default function ShopkeeperLoginPage() {
  return <LoginClient initialTab="shopkeeper" />;
}
