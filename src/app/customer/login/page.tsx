import LoginClient from "./_components/LoginClient";

// Static on purpose: it takes no request data, so it is built once and served from the CDN. The shopkeeper tab has
// its own address (/shopkeeper/login) for the same reason, instead of this page reading `?tab=` on every visit.
export default function CustomerLoginPage() {
  return <LoginClient initialTab="customer" />;
}
