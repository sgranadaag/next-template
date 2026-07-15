import { ApiError } from "@errors/api.error";
import type { HttpMethod, IApiConfig, IApiOptions } from "@shared/core/requestInit.types";
import {  urlWithParams } from "@utils/url.util";
import { pipe } from "ramda"

const buildUrl = (config: IApiConfig,
  method: HttpMethod,
  endpoint: string,
  options?: IApiOptions) => {
  let url = config.endpoints[method]?.[endpoint];
  if (!url) {
    throw new Error(`No endpoint registered for "${method}.${endpoint}"`);
  }

  if (options?.isQueryString && options.params) url = urlWithParams(url, options.params)

  return `${config.baseUrl}${url}`
}


const buildHeaders = (): HeadersInit => {
  return pipe(addResponseTypeHeader, addLanguageHeader)({})

}
const addResponseTypeHeader = (headers: HeadersInit): HeadersInit => ({
  ...headers,
  "Content-Type": "application/json"
})

const addLanguageHeader = (headers: HeadersInit): HeadersInit => ({
  ...headers,
  'Accept-Language': "es",
})

const buildOptions = (
  method: HttpMethod,
  options?: IApiOptions): RequestInit => ({
    method,
    headers: buildHeaders(),
    body: options?.params && !options.isQueryString ? JSON.stringify(options.params) : undefined
  })


const formmatResponse = async <T>(response: Response) => {
  if (!response.ok) {
    const message = await response.text().catch(() => response.statusText);
    throw new ApiError(message || "Request failed", response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const request = async <T>(
  config: IApiConfig,
  method: HttpMethod,
  endpoint: string,
  options?: IApiOptions
): Promise<T> => {
  const url = buildUrl(config, method, endpoint, options)
  const initialOptions = buildOptions( method, options)

  const response = await fetch(url, initialOptions);

  return formmatResponse<T>(response)
};
