import OrdersView from "@/components/OrdersView";

export const metadata = { title: "Orders", robots: { index: false, follow: false } };
export default function Orders() {
  return <OrdersView />;
}
