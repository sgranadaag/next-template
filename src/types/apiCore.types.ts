export type HttpMethod = "get" | "post" | "put" | "patch" | "delete";

export type EndpointMap = Record<string, string>;

export interface IApiConfig {
  baseUrl: string;
  endpoints: Partial<Record<HttpMethod, EndpointMap>>;
}

export interface IApiOptions {
  params?: Record<string, string | number | boolean>;
  pathParams?: Record<string, string | number>;
  isQueryString?: boolean;
  isFormData?: boolean;
  headers?: Record<string, string>;
  token?: string;
}
