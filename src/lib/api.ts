/**
 * Base URL of the Python backend (FastAPI, in the portfolio-api repo). It serves the chat,
 * comments, likes, the contact form and saved chat history.
 * Set NEXT_PUBLIC_API_URL to http://localhost:8000 to work against a local backend.
 */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "https://api.prasantkumarsahu.com").replace(/\/$/, "");
