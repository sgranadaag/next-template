import { API_BASE_URL } from "@constants/api.constants";
import { ApiError } from "@errors/api.error";
import type { RequestInitWithBody } from "@shared/core/requestInit.types";
import { buildUrl } from "@utils/url.util";

export class ApiCore {
  protected readonly baseUrl: string;

  constructor(baseUrl = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  protected async request<T>(endpoint: string, init: RequestInitWithBody = {}): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...init,
      headers: this.buildHeaders(init.headers),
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

  protected get<T>(
    endpoint: string,
    params?: Record<string, string | number>,
    init?: RequestInitWithBody,
  ): Promise<T> {
    return this.request<T>(buildUrl(endpoint, params), { ...init, method: "GET" });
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

  private buildHeaders(headers?: HeadersInit): HeadersInit {
    return {
      "Content-Type": "application/json",
      ...headers,
    };
  }
}
