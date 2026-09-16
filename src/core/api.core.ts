import { ApiError } from "@errors/api.error";
import { HttpMethod, IApiConfig, IApiOptions } from "@shared/apiCore.types";
import { getEndpointUrl } from "@utils/url.util";

const buildAuthHeader = (token?: string): Record<string, string> =>
  token ? { Authorization: `Bearer ${token}` } : {};

const buildHeaders = (headers?: Record<string, string>, token?: string): HeadersInit => ({
  "Content-Type": "application/json",
  "Accept-Language": "es",
  ...buildAuthHeader(token),
  ...headers,
});

const buildFormData = (params?: Record<string, string | number | boolean>): FormData => {
  const formData = new FormData();
  Object.entries(params ?? {}).forEach(([key, value]) => formData.append(key, String(value)));
  return formData;
};

const buildOptions = (method: HttpMethod, options?: IApiOptions): RequestInit => {
  if (options?.isFormData) return {
    method,
    headers: { "Accept-Language": "es", ...buildAuthHeader(options.token), ...options.headers },
    body: buildFormData(options.params),
  };

  return {
    method,
    headers: buildHeaders(options?.headers, options?.token),
    body: options?.params && !options.isQueryString ? JSON.stringify(options.params) : undefined,
  };
};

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
  const url = getEndpointUrl(
    config,
    method,
    endpoint,
    options?.params,
    options?.isQueryString,
    options?.pathParams
  );
  const requestOptions = buildOptions(method, options);

  const response = await fetch(url, requestOptions);

  return formatResponse<T>(response);
};
