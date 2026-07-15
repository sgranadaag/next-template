import { useCallback, type Dispatch } from "react";

import type { IAction } from "@shared/context/context.types";

/**
 * Shared by every entity's context in the Context + useReducer state layer:
 * dispatches a start action, runs an async fetcher, and dispatches either
 * the given success action or the entity's error action — so each context
 * only has to describe *what* to fetch, not the start/success/error dance.
 * `startAction`/`errorAction` are typed against the same `IAction` contract
 * every entity's action union is built from, so any entity can plug in here
 * polymorphically without this hook knowing its concrete action union.
 */
export function useAsyncDispatch<TAction extends { type: string }>(
  startAction: IAction<TAction["type"]>,
  errorAction: IAction<TAction["type"]>,
  dispatch: Dispatch<TAction>
) {
  return useCallback(
    async <TSuccess extends Extract<TAction, { payload: unknown }>>(
      successType: TSuccess["type"],
      fetcher: () => Promise<TSuccess["payload"]>
    ) => {
      dispatch(startAction as unknown as TAction);
      try {
        const payload = await fetcher();
        dispatch({ type: successType, payload } as unknown as TAction);
      } catch (error) {
        dispatch({
          type: errorAction.type,
          payload: error instanceof Error ? error.message : "Something went wrong",
        } as unknown as TAction);
      }
    },
    [dispatch, startAction, errorAction]
  );
}
