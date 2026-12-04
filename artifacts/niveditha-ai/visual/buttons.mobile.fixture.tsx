import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Button } from "../src/components/ui/button";
import "../src/index.css";
import { mobileCases } from "./buttons.mobile.cases";
import "./buttons.mobile.fixture.css";

function TouchButtons() {
  const [activations, setActivations] = useState<Record<string, number>>({});
  const recordActivation = (key: string) => setActivations((counts) => ({
    ...counts, [key]: (counts[key] ?? 0) + 1,
  }));

  return (
    <main className="touch-button-fixture">
      <h1>Touch button checks</h1>
      <p data-testid="neutral-touch-target">Tap here to leave a button.</p>
      {mobileCases.map(({ id, className, surface }) => (
        <section key={id} data-case={id} className={`touch-fixture-row ${surface}`}>
          <h2>{id}</h2>
          {[false, true].map((disabled) => {
            const key = `${id}-${disabled ? "disabled" : "enabled"}`;
            return (
              <Button
                key={key}
                className={className}
                disabled={disabled}
                data-activations={activations[key] ?? 0}
                onClick={() => recordActivation(key)}
              >
                Studio action
              </Button>
            );
          })}
        </section>
      ))}
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<TouchButtons />);
