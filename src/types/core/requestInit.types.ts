export interface RequestInitWithBody extends RequestInit {
  body?: BodyInit | null;
}

export type HttpMethod = "get" | "post" | "put" | "patch" | "delete";

export type EndpointMap = Record<string, string>;

export interface IApiConfig {
  baseUrl: string;
  endpoints: Partial<Record<HttpMethod, EndpointMap>>;
}

export interface IApiOptions{
  params?: Record<string, string | number>,
  isQueryString?: boolean,
  headers?: HeadersInit
}