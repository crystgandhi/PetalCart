"use client";

import Link from "next/link";
import SimulationNotice from "../components/SimulationNotice";
import { useEffect, useRef, useState } from "react";

export default function AccessibilityTestingPage() {
  const [a11yMode, setA11yMode] = useState("none");
  const [a11yRan, setA11yRan] = useState(false);
  

  return (
    <>
    <header className="site-header">
  <a className="brand" href="/" aria-label="PetalCart home">
    <span className="brand-mark">⚗</span>

    <span>
      <strong>PetalCart</strong>
      <small>Automation Lab</small>
    </span>
  </a>

  <nav aria-label="Primary navigation">
    <a href="/#catalog">Shop Flowers</a>
    <a href="/#labs">Practice Lab</a>
    <a href="/#bug-lab">Create Bug</a>
    <a href="/#scenarios">Test Scenarios</a>
    <a href="/#guide">Guide</a>
  </nav>
</header>
    <main>
      {
        <section className="a11y-lab" id="accessibility-testing">
            <div className="a11y-heading">
            <p className="eyebrow">Accessibility automation</p>
            <h2>Audit an accessible flower form</h2>
            <p>
              Inject a common accessibility defect, run the audit, and inspect
              which WCAG-oriented checks pass or fail.
            </p>
          </div>
          <SimulationNotice>
            Audit results are predefined for learning. This is not a live
            axe-core, Lighthouse, or assistive-technology scan.
          </SimulationNotice>
          <div className="a11y-toolbar">
            <label>
              Test condition
              <select
                value={a11yMode}
                onChange={(e) => {
                  setA11yMode(e.target.value);
                  setA11yRan(false);
                }}
                data-testid="a11y-condition"
              > <option value="none">Accessible baseline</option>
                <option value="contrast">Low color contrast</option>
                <option value="label">Missing form label</option>
                <option value="focus">Hidden focus indicator</option>
              </select>
            </label>
            <button
             type="button"
              onClick={() => setA11yRan(true)}
              data-testid="run-a11y-audit"
            >
              ◎ Run accessibility audit
            </button>
          </div>
          <div className="a11y-grid">
            <div
              className={`a11y-preview ${a11yMode === "contrast" ? "low-contrast" : ""} ${a11yMode === "focus" ? "hidden-focus" : ""}`}
            >
              <div className="a11y-browser">
                <i />
                <i />
                <i />
                <span>Checkout gift message</span>
              </div>
              <div className="a11y-demo">
                <span className="a11y-tag">Practice component</span>
                <h3>Send flowers as a gift</h3>
                <p>Include a message for the recipient.</p>
                <div className="a11y-field">
                  {a11yMode === "label" ? (
                    <span>Recipient name</span>
                  ) : (
                    <label htmlFor="a11y-name">Recipient name</label>
                  )}
                  <input
                    id="a11y-name"
                    placeholder="Alex Morgan"
                    data-testid="a11y-name-input"
                  />
                </div>
                <fieldset>
                  <legend>Message style</legend>
                  <label>
                    <input type="radio" name="a11y-tone" defaultChecked /> Warm
                  </label>
                  <label>
                    <input type="radio" name="a11y-tone" /> Simple
                  </label>
                </fieldset>
                <button data-testid="a11y-demo-submit">
                  Save gift message
                </button>
                <small>
                  Keyboard hint: use Tab and Shift + Tab to inspect focus order.
                </small>
              </div>
            </div>
            <div className="a11y-results">
              <header>
                <div>
                  <span>Accessibility report</span>
                  <small>Rules based on WCAG 2.2 AA</small>
                </div>
                {a11yRan && (
                  <b className={a11yMode === "none" ? "passed" : "failed"}>
                    {a11yMode === "none" ? "4 passed" : "3 passed · 1 failed"}
                  </b>
                )}
              </header>
              {[
                [
                  "Accessible name",
                  a11yMode !== "label",
                  "Form controls have programmatic labels",
                ],
                [
                  "Color contrast",
                  a11yMode !== "contrast",
                  "Text contrast meets the 4.5:1 target",
                ],
                [
                  "Focus visible",
                  a11yMode !== "focus",
                  "Keyboard focus is visually identifiable",
                ],
                [
                  "Keyboard order",
                  true,
                  "Interactive controls follow logical DOM order",
                ],
              ].map(([name, pass, detail]) => (
                <article
                  key={String(name)}
                  className={!a11yRan ? "pending" : pass ? "pass" : "fail"}
                  data-testid={`a11y-check-${String(name).toLowerCase().replaceAll(" ", "-")}`}
                >
                  <span>{!a11yRan ? "○" : pass ? "✓" : "×"}</span>
                  <div>
                    <h3>{name}</h3>
                    <p>{detail}</p>
                    {a11yRan && !pass && (
                      <small>
                        {name === "Accessible name"
                          ? "Add a label element or aria-label to the input."
                          : name === "Color contrast"
                            ? "Increase foreground/background contrast to at least 4.5:1."
                            : "Restore a visible :focus-visible outline."}
                      </small>
                    )}
                  </div>
                  <code>{!a11yRan ? "NOT RUN" : pass ? "PASS" : "FAIL"}</code>
                </article>
              ))}
              {a11yRan && (
                <div
                  className={`a11y-summary ${a11yMode === "none" ? "passed" : "failed"}`}
                  role="status"
                  data-testid="a11y-result"
                >
                  <b>
                    {a11yMode === "none"
                      ? "No accessibility violations found"
                      : "1 accessibility violation found"}
                  </b>
                  <p>
                    {a11yMode === "none"
                      ? "The practice component passes all selected rules."
                      : "Fix the failed rule, then rerun the automated audit."}
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      }
    </main>
    </>
  );
}
