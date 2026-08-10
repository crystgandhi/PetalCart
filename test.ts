import { extractEntities } from "./src/chatbot/entityExtractor";

console.log(extractEntities("Where is ORD12345?"));
console.log(extractEntities("Apply PETAL10"));
console.log(extractEntities("Need 25% discount"));
console.log(extractEntities("Track ORD98765 and apply PETAL10"));