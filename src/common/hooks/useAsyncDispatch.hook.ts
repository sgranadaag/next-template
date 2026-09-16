import { useCallback } from "react";
import type { Dispatch } from "react";

import { DEFAULT_ERROR_MESSAGE } from "@constants/state.constant";

export function useAsyncDispatch<TAction extends { type: string }>(
  startType: TAction["type"],
  errorType: TAction["type"],
  dispatch: Dispatch<TAction>
) {
  return useCallback(
    async <TSuccess extends Extract<TAction, { payload: unknown }>>(
      successType: TSuccess["type"],
      fetcher: () => Promise<TSuccess["payload"]>
    ): Promise<void> => {
      dispatch({ type: startType } as unknown as TAction);

      try {
        const payload = await fetcher();

        dispatch({ type: successType, payload } as unknown as TAction);
      } catch (error) {
        dispatch({
          type: errorType,
          payload: error instanceof Error ? error.message : DEFAULT_ERROR_MESSAGE,
        } as unknown as TAction);
      }
    },
    [dispatch, startType, errorType]
  );
}
