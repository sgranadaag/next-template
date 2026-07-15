import { HttpMethod, IApiConfig } from "@shared/core/requestInit.types";

export  function urlWithParams(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;

  return Object.entries(params).reduce(
    (url, [key, value]) => url.replace(`:${key}`, String(value)),
    template,
  );
}

export const getEndpointUrl = (config: IApiConfig, method: HttpMethod, endpoint: string, params?: Record<string, string | number>, isQueryString?:boolean): string => {
  const url = config.endpoints[method]?.[endpoint];

  if (!url) {
    throw new Error(`No endpoint registered for "${method}.${endpoint}"`);
  }

  if(isQueryString && params) return urlWithParams(url, params)

  return url;
};
