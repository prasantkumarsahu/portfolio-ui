/**
 * Base URL of the Python backend (FastAPI, in the portfolio-api repo). It serves the chat,
 * comments, likes, the contact form and saved chat history.
 * Set NEXT_PUBLIC_API_URL to http://localhost:8000 to work against a local backend.
 */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "https://api.prasantkumarsahu.com").replace(/\/$/, "");

export class ApiError extends Error {
    constructor(
        message: string,
        readonly status: number,
    ) {
        super(message);
    }
}

/** Calls the API, with the visitor's token when given, and returns the JSON body. */
export async function api<T>(path: string, { token, ...init }: RequestInit & { token?: string | null } = {}): Promise<T> {
    let response: Response;
    try {
        response = await fetch(`${API_URL}${path}`, {
            ...init,
            headers: {
                ...(init.body ? { "Content-Type": "application/json" } : {}),
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...init.headers,
            },
        });
    } catch {
        throw new ApiError("Couldn't reach the server. Check your connection and try again.", 0);
    }
    if (!response.ok) {
        let message = "Something went wrong. Please try again.";
        try {
            const body = await response.json();
            if (typeof body.detail === "string") message = body.detail;
            else if (Array.isArray(body.detail)) message = "Please check what you entered and try again.";
        } catch {
            // Not JSON: keep the generic message
        }
        throw new ApiError(message, response.status);
    }
    return (response.status === 204 ? undefined : await response.json()) as T;
}
