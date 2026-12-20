import { Suspense } from "react";
import Converter from "./Converter";

export const metadata = { title: "SheetBake: Converter" };

export default function AppPage() {
  return (
    <Suspense>
      <Converter />
    </Suspense>
  );
}
