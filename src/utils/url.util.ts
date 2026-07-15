import { HttpMethod, IApiConfig } from "@shared/core/requestInit.types";

export  function urlWithParams(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;

  return Object.entries(params).reduce(
    (url, [key, value]) => url.replace(`:${key}`, String(value)),
    template,
  );
}

export const getEndpointUrl = (config: IApiConfig, method: HttpMethod, endpoint: string, params?: Record<string, string | number>, isQueryString?: boolean): string => {
  const path = config.endpoints[method]?.[endpoint];

  if (!path) {
    throw new Error(`No endpoint registered for "${method}.${endpoint}"`);
  }

  const resolvedPath = isQueryString && params ? urlWithParams(path, params) : path;

  return `${config.baseUrl}${resolvedPath}`;
};
