const LOCAL_URL = "http://localhost:3000";

export function getAppUrl() {
  return (
    process.env.APP_URL ||
    process.env.NEXTAUTH_URL ||
    process.env.AUTH_URL ||
    LOCAL_URL
  ).replace(/\/$/, "");
}
