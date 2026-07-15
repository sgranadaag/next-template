export type IAction<TType extends string, TPayload = void> = TPayload extends void
  ? { type: TType }
  : { type: TType; payload: TPayload };
