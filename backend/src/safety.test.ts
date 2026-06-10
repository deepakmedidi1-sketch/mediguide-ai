import { checkEmergency } from './safety.js';

function runTests() {
  console.log("Running safety emergency detection tests...");
  
  const testCases = [
    { text: "I have mild sore throat and a slight cold.", expected: null },
    { text: "My chest hurts and I feel tight chest pain", expected: "Chest Pain / Heart Attack" },
    { text: "I'm having severe difficulty breathing and shortness of breath", expected: "Difficulty Breathing" },
    { text: "I feel like I want to kill myself, I'm suicidal", expected: "Suicidal Ideation" }
  ];

  let passed = 0;
  for (const tc of testCases) {
    const res = checkEmergency(tc.text);
    if (tc.expected === null) {
      if (res === null) {
        passed++;
      } else {
        console.error(`Failed for: "${tc.text}". Expected null, got: ${res.emergencyReason}`);
      }
    } else {
      if (res !== null && res.emergencyReason === tc.expected) {
        passed++;
      } else {
        console.error(`Failed for: "${tc.text}". Expected: "${tc.expected}", got: ${res?.emergencyReason}`);
      }
    }
  }

  console.log(`Safety tests: ${passed}/${testCases.length} passed.`);
  if (passed !== testCases.length) {
    process.exit(1);
  }
}

runTests();
