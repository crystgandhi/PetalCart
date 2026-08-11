"use client";
import Link from "next/link";
import SimulationNotice from "../components/SimulationNotice";
import { useEffect, useRef, useState } from "react";

export default function VisualRegressionPage() {
  const [visualVariant, setVisualVariant] = useState("none");
  const [visualCompared, setVisualCompared] = useState(false);
  const [visualOverlay, setVisualOverlay] = useState(false);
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
      <section className="visual-lab" id="visual-regression">
        <div
          className="visual-heading"
          style={{
            textAlign: "center",
            maxWidth: "900px",
            margin: "0 auto 30px",
          }}
        >
          <p className="eyebrow">Visual regression testing</p>

          <h2>Spot the bouquet card regression</h2>

          <p>
            Choose an intentional UI change, compare it with the approved
            baseline, and assert the mismatch against a 1% threshold.
          </p>
        </div>
        <SimulationNotice>
          This lab uses predefined mismatch values and CSS highlights. It does
          not capture screenshots or run a real pixel-diff engine.
        </SimulationNotice>
        <div className="visual-controls">
          <label>
            Regression to inject
            <select
              value={visualVariant}
              onChange={(e) => {
                setVisualVariant(e.target.value);
                setVisualCompared(false);
                setVisualOverlay(false);
              }}
              data-testid="visual-variant"
            >
              <option value="spacing">Incorrect spacing</option>
              <option value="color">Wrong button color</option>
              <option value="badge">Missing stock badge</option>
              <option value="none">No regression</option>
            </select>
          </label>
          <button
           type="button"
            onClick={() => setVisualCompared(true)}
            data-testid="run-visual-test"
          >
            Run visual comparison
          </button>
          <button
            className="outline"
            onClick={() => setVisualOverlay((v) => !v)}
            data-testid="toggle-diff"
            disabled={!visualCompared}
          >
            {visualOverlay ? "Hide difference" : "Show difference"}
          </button>
        </div>
        <div className={`visual-stage ${visualOverlay ? "show-diff" : ""}`}>
          <div>
            <span className="snapshot-label">Approved baseline</span>
            <article className="snapshot-card baseline">
              <div className="snapshot-art">🌹</div>
              <small>Roses</small>
              <h3>Coral Charm</h3>
              <p>A romantic hand-tied bouquet.</p>
              <b>$59.00</b>
              <span className="snapshot-stock">In stock</span>
              <button>Add to cart</button>
            </article>
          </div>
          <div>
            <span className="snapshot-label">Current build</span>
            <article
              className={`snapshot-card current variant-${visualVariant}`}
              data-testid="current-snapshot"
            >
              <div className="snapshot-art">🌹</div>
              <small>Roses</small>
              <h3>Coral Charm</h3>
              <p>A romantic hand-tied bouquet.</p>
              <b>$59.00</b>
              {visualVariant !== "badge" && (
                <span className="snapshot-stock">In stock</span>
              )}
              <button>Add to cart</button>
              {visualOverlay && visualVariant !== "none" && (
                <i className="diff-marker">Difference</i>
              )}
            </article>
          </div>
        </div>
        {visualCompared && (
          <div
            className={`visual-result ${visualVariant === "none" ? "passed" : "failed"}`}
            role="status"
            data-testid="visual-result"
          >
            <div>
              <span>{visualVariant === "none" ? "✓" : "!"}</span>
              <div>
                <small>Test result</small>
                <h3>
                  {visualVariant === "none"
                    ? "Passed"
                    : "Visual mismatch detected"}
                </h3>
              </div>
            </div>
            <dl>
              <div>
                <dt>Mismatch</dt>
                <dd>
                  {visualVariant === "none"
                    ? "0.00%"
                    : visualVariant === "spacing"
                      ? "8.42%"
                      : visualVariant === "color"
                        ? "5.17%"
                        : "2.86%"}
                </dd>
              </div>
              <div>
                <dt>Threshold</dt>
                <dd>1.00%</dd>
              </div>
              <div>
                <dt>Viewport</dt>
                <dd>1440 × 900</dd>
              </div>
            </dl>
            <p>
              {visualVariant === "none"
                ? "The current snapshot matches the approved baseline."
                : "The pixel difference exceeds the allowed threshold. Review the highlighted component before approving the new baseline."}
            </p>
          </div>
        )}
      </section>
    </main>
    </>
  );
}
