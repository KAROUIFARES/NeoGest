/**
 * Centralize the API base URL logic.
 * window.location.hostname will be 'localhost' when accessed from the PC
 * and will be the PC's local IP (e.g., 192.168.0.173) when accessed from a phone.
 */
export const API_BASE_URL = `http://${window.location.hostname}:5200`;
