import { intents } from "./intents";

export function recognizeIntent(message: string) {
  const text = message.toLowerCase();
  const detectedIntents: string[] = [];
  let bestScore = 0;

  for (const [intent, keywords] of Object.entries(intents)) {
    let score = 0;
    for (const keyword of keywords) {
      if (text.includes(keyword)) {
        score++;
        continue;
      }
      const words = keyword.split(" ");
      const matched = words.filter(word => text.includes(word)).length;
      if (matched === words.length) {
     // if (matched >= Math.ceil(words.length / 2)) {
        score++;
      }
    }

    if (score > 0) {
  detectedIntents.push(intent);
}
if (score > bestScore) {
  bestScore = score;
}
  }
  if (detectedIntents.includes("cancellation")) {
  return {
    intents: ["cancellation"],
    confidence: 100,
  };
}

if (detectedIntents.includes("promotion")) {
  return {
    intents: ["promotion"],
    confidence: 100,
  };
}

if (detectedIntents.includes("tracking")) {
  return {
    intents: ["tracking"],
    confidence: 100,
  };
}

 const confidence =
  bestScore === 0 ? 0 :
  bestScore === 1 ? 60 :
  bestScore === 2 ? 80 :
  95;
  return {
  intent: detectedIntents[0] || "fallback",
  intents: detectedIntents,
  confidence,
};

}