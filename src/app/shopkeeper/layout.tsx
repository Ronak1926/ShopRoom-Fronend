import EarlyData from "@/components/EarlyData";

export default function ShopkeeperLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <EarlyData />
      {children}
    </>
  );
}
