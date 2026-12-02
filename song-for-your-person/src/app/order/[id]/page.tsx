import { Suspense } from "react";
import { OrderView } from "@/components/OrderView";

export default function OrderPage({ params }: PageProps<"/order/[id]">) {
  return (
    <Suspense fallback={null}>
      {params.then(({ id }) => (
        <OrderView id={id} />
      ))}
    </Suspense>
  );
}
