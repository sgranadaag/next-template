import { API_BASE_URL } from "@constants/api.constants";
import { ApiError } from "@errors/api.error";

type RequestInitWithBody = RequestInit & { body?: BodyInit | null };

/**
 * Base HTTP client every domain service extends.
 * Centralizes base URL and error handling so services only need to
 * describe endpoints and response shapes.
 */
export class ApiCore {
  protected baseUrl: string = API_BASE_URL;

  protected async request<T>(endpoint: string, init: RequestInitWithBody = {}): Promise<T> {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...init.headers,
    };

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...init,
      headers,
    });

    if (!response.ok) {
      const message = await response.text().catch(() => response.statusText);
      throw new ApiError(message || "Request failed", response.status);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }

  protected get<T>(endpoint: string, init?: RequestInitWithBody): Promise<T> {
    return this.request<T>(endpoint, { ...init, method: "GET" });
  }

  protected post<T>(endpoint: string, body?: unknown, init?: RequestInitWithBody): Promise<T> {
    return this.request<T>(endpoint, {
      ...init,
      method: "POST",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  }

  protected put<T>(endpoint: string, body?: unknown, init?: RequestInitWithBody): Promise<T> {
    return this.request<T>(endpoint, {
      ...init,
      method: "PUT",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  }

  protected patch<T>(endpoint: string, body?: unknown, init?: RequestInitWithBody): Promise<T> {
    return this.request<T>(endpoint, {
      ...init,
      method: "PATCH",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  }

  protected delete<T>(endpoint: string, init?: RequestInitWithBody): Promise<T> {
    return this.request<T>(endpoint, { ...init, method: "DELETE" });
  }
}
