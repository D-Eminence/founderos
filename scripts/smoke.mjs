const base = process.env.SMOKE_BASE_URL || "http://localhost:3000";

const checks = [
  ["health", "/api/health", 200],
  ["register screen", "/register", 200],
  ["login screen", "/login", 200],
  ["forgot-password screen", "/forgot-password", 200],
  ["email-verification screen", "/verify-email", 200],
  ["invalid invitation screen", "/invite/not-a-real-token", 200],
  ["protected dashboard redirect", "/dashboard", 307],
];

let failures = 0;
for (const [name, path, expected] of checks) {
  try {
    const response = await fetch(`${base}${path}`, { redirect: "manual" });
    const passed = response.status === expected;
    console.log(`${passed ? "PASS" : "FAIL"} ${name}: ${response.status}`);
    if (!passed) failures += 1;
  } catch (error) {
    failures += 1;
    console.error(`FAIL ${name}: ${error.message}`);
  }
}

const invalidRegistration = await fetch(`${base}/api/auth/register`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ email: "invalid" }),
});
console.log(`${invalidRegistration.status === 400 ? "PASS" : "FAIL"} registration validation: ${invalidRegistration.status}`);
if (invalidRegistration.status !== 400) failures += 1;

if (failures) {
  console.error(`Smoke test failed: ${failures} check(s)`);
  process.exit(1);
}
console.log("FounderOS smoke test passed.");
