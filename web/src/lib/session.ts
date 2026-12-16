export function getSessionId(): string {
  if (typeof window === "undefined") return "guest-ssr";
  const key = "pausebite_session_id";
  let id = localStorage.getItem(key);
  if (!id) {
    id = "guest-" + crypto.randomUUID();
    localStorage.setItem(key, id);
  }
  return id;
}