export interface ChatbotTest {
  name: string;
  input: string;
  expected: string;
}

export const chatbotTests: ChatbotTest[] = [
  {
    name: "Delivery Information",
    input: "What are your delivery options?",
    expected: "Standard delivery",
  },
  {
    name: "Return Policy",
    input: "Can I return damaged flowers?",
    expected: "24 hours",
  },
  {
    name: "Promotion",
    input: "Apply promo code PETAL10",
    expected: "10%",
  },
  {
    name: "Order Tracking",
    input: "Where is FL-2072?",
    expected: "FL-2072",
  },
  {
    name: "Discount Percentage",
    input: "Apply 25% discount",
    expected: "25%",
  },
  {
    name: "Fallback Response",
    input: "Tell me a joke",
    expected: "I can help",
  },
];