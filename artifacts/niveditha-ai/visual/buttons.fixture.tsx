import { createRoot } from "react-dom/client";
import { Menu } from "lucide-react";
import { Button } from "../src/components/ui/button";
import "../src/index.css";
import { cases } from "./buttons.cases";
import "./buttons.fixture.css";

createRoot(document.getElementById("root")!).render(
  <main className="button-fixture">
    <h1>Shared buttons and caller color overrides</h1>
    <p>Enabled and disabled pairs · real theme CSS · no application providers</p>
    {cases.map(({ id, variant, className, surface, native }) => (
      <section key={id} data-case={id} className={`fixture-row ${surface ?? ""}`}>
        <span className="fixture-label">{id}</span>
        {[false, true].map((disabled) => native ? (
          <button key={String(disabled)} className={className} disabled={disabled} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
        ) : (
          <Button key={String(disabled)} variant={variant} className={className} disabled={disabled}>
            Studio action
          </Button>
        ))}
      </section>
    ))}
  </main>,
);
