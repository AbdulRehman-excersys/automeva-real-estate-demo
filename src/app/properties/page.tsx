import type { Metadata } from "next";
import { Suspense } from "react";
import { PropertiesView } from "@/features/properties/properties-view";

export const metadata: Metadata = { title: "Properties" };

export default function Page() {
  return (
    <Suspense>
      <PropertiesView />
    </Suspense>
  );
}
