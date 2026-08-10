import Link from "next/link";

export default function AdvancedLabNav() {
  return (
    <nav className="direct-lab-nav" aria-label="Advanced automation labs">
      <span>Jump to a lab</span>
      <Link href="/visual-regression">◫ Visual Regression</Link>
      <Link href="/chatbot-testing">✿ Chatbot Testing</Link>
      <Link href="/api-simulation">↗ API Simulation</Link>
      <Link href="/accessibility-testing">◎ Accessibility</Link>
    </nav>
  );
}
