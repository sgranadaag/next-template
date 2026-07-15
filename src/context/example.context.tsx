"use client";

import { createContext, useCallback, useContext, useMemo, useReducer, type ReactElement, type ReactNode } from "react";

import { EXAMPLE_CONFIG } from "@config/api/example.config";
import { request } from "@core/api.core";
import { useAsyncDispatch } from "@hooks/useAsyncDispatch.hook";
import type { Character, CharacterListResponse } from "@shared/example/example.types";
import { exampleReducer, initialState } from "@reducers/example.reducer";
import { EXAMPLE_ACTIONS, type IExampleContext } from "@shared/context/example.types";

const ExampleContext = createContext<IExampleContext | undefined>(undefined);

const ExampleProvider = ({ children }: { children: ReactNode }): ReactElement => {
  const [state, dispatch] = useReducer(exampleReducer, initialState);
  const runFetch = useAsyncDispatch(
    { type: EXAMPLE_ACTIONS.FETCH_START },
    { type: EXAMPLE_ACTIONS.FETCH_ERROR },
    dispatch
  );

  const fetchCharacters = useCallback(
    () =>
      runFetch(EXAMPLE_ACTIONS.FETCH_CHARACTERS_SUCCESS, async () => {
        const response = await request<CharacterListResponse>(EXAMPLE_CONFIG, "get", "characters");
        return response.results;
      }),
    [runFetch]
  );

  const fetchCharacterDetail = useCallback(
    (id: string) =>
      runFetch(EXAMPLE_ACTIONS.FETCH_CHARACTER_DETAIL_SUCCESS, () =>
        request<Character>(EXAMPLE_CONFIG, "get", "characterById", { isQueryString: true, params: { id } })
      ),
    [runFetch]
  );

  const clearSelectedCharacter = useCallback(() => {
    dispatch({ type: EXAMPLE_ACTIONS.CLEAR_SELECTED_CHARACTER });
  }, []);

  const value = useMemo<IExampleContext>(
    () => ({
      ...state,
      fetchCharacters,
      fetchCharacterDetail,
      clearSelectedCharacter,
    }),
    [state, fetchCharacters, fetchCharacterDetail, clearSelectedCharacter]
  );

  return <ExampleContext.Provider value={value}>{children}</ExampleContext.Provider>;
};

const useExampleContext = (): IExampleContext => {
  const context = useContext(ExampleContext);
  if (!context) {
    throw new Error("useExampleContext must be used within an ExampleProvider");
  }
  return context;
};

export { ExampleProvider, useExampleContext };
