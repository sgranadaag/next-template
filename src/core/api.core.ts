import { ApiError } from "@errors/api.error";
import type { HttpMethod, IApiConfig, IApiOptions } from "@shared/core/requestInit.types";
import { getEndpointUrl } from "@utils/url.util";

const buildHeaders = (headers?: Record<string, string>): HeadersInit => ({
  "Content-Type": "application/json",
  "Accept-Language": "es",
  ...headers,
});

const buildOptions = (method: HttpMethod, options?: IApiOptions): RequestInit => ({
  method,
  headers: buildHeaders(options?.headers),
  body: options?.params && !options.isQueryString ? JSON.stringify(options.params) : undefined,
});

const formatResponse = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    const message = await response.text().catch(() => response.statusText);
    throw new ApiError(message || "Request failed", response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
};

export const request = async <T>(
  config: IApiConfig,
  method: HttpMethod,
  endpoint: string,
  options?: IApiOptions
): Promise<T> => {
  const url = getEndpointUrl(config, method, endpoint, options?.params, options?.isQueryString);
  const requestOptions = buildOptions(method, options);

  const response = await fetch(url, requestOptions);

  return formatResponse<T>(response);
};
