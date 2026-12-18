// app/plots/page.tsx — Server Component
import PlotMap from "./PlotMap";

export default function Page() {
  return (
    <main>
      <h1>Our plots</h1>
      <PlotMap project="kibaoni-chunya-mjini-chokaa-chunya-plots" />
    </main>
  );
}
