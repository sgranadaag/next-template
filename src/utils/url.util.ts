import type { HttpMethod, IApiConfig } from "@shared/apiCore.types";

/**
 * Replaces the `:name` placeholders of a URL template with the given values.
 * @param template - A URL path that may contain zero or more `:name` placeholders (e.g. `/items/:id`).
 * @param params - Map from placeholder name (without the colon) to the value that replaces it. When omitted, `template` is returned unchanged. A placeholder with no matching key is left as is; a name repeated in `template` only has its first occurrence replaced.
 * @returns `template` with every matching `:name` placeholder substituted.
 */
export function urlWithParams(template: string, params?: Record<string, string | number | boolean>): string {
  if (!params) return template;

  return Object.entries(params).reduce(
    (resolved, [name, value]) => resolved.replace(`:${name}`, String(value)),
    template
  );
}

/**
 * Builds the absolute URL of an endpoint registered in an API service
 * config, resolving its path params and, when the endpoint reads its input
 * from the URL instead of the request body, its query params too.
 * @param config - The service's `IApiConfig`: `baseUrl` plus the endpoints it exposes per HTTP method.
 * @param method - The HTTP method whose endpoint map `endpoint` is looked up in.
 * @param endpoint - The endpoint key registered under `config.endpoints[method]`.
 * @param params - Values the caller intends to send with the request. They are applied to the URL (through `urlWithParams`) only when `isQueryString` is true; otherwise the caller sends them as the request body and this function ignores them.
 * @param isQueryString - When true, `params` fills the path's `:name` placeholders. Omit or leave false for endpoints that take a JSON body.
 * @param pathParams - Values that fill the `:name` placeholders identifying a resource (e.g. an id in `/items/:id`). Always applied, regardless of `isQueryString`, and resolved before `params`.
 * @returns The full URL: `config.baseUrl` followed by the endpoint path with every applicable placeholder resolved.
 * @throws {Error} When no path is registered for `method`/`endpoint` in `config.endpoints`.
 */
export const getEndpointUrl = (
  config: IApiConfig,
  method: HttpMethod,
  endpoint: string,
  params?: Record<string, string | number | boolean>,
  isQueryString?: boolean,
  pathParams?: Record<string, string | number>
): string => {
  const path = config.endpoints[method]?.[endpoint];

  if (!path) {
    throw new Error(`No endpoint registered for "${method}.${endpoint}"`);
  }

  const withPathParams = urlWithParams(path, pathParams);
  const resolvedPath = isQueryString && params ? urlWithParams(withPathParams, params) : withPathParams;

  return `${config.baseUrl}${resolvedPath}`;
};
