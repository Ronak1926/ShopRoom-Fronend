import EarlyData from "@/components/EarlyData";
import PushNotificationHost from "@/components/notifications/PushNotificationHost";
import CustomerBackgroundSync from "@/components/customer/CustomerBackgroundSync";

export default function CustomerLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <EarlyData />
      <PushNotificationHost />
      <CustomerBackgroundSync />
      {children}
    </>
  );
}
