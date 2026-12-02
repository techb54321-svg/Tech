import { Suspense } from "react";
import { FakeCheckout } from "@/components/FakeCheckout";

export default function FakeCheckoutPage({ params }: PageProps<"/fake-checkout/[id]">) {
  return (
    <Suspense fallback={null}>
      {params.then(({ id }) => (
        <FakeCheckout id={id} />
      ))}
    </Suspense>
  );
}
