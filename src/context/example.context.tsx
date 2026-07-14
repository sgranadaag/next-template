"use client";

import { createContext, useCallback, useContext, useReducer } from "react";
import type { ReactNode } from "react";

import { exampleService } from "@services/example.service";
import type {
  CreateExampleDto,
  Example,
  ExampleFilters,
  UpdateExampleDto,
} from "@shared/example.types";

interface ExampleState {
  items: Example[];
  total: number;
  isLoading: boolean;
  error: string | null;
}

type ExampleAction =
  | { type: "FETCH_START" }
  | { type: "FETCH_SUCCESS"; payload: { items: Example[]; total: number } }
  | { type: "FETCH_ERROR"; payload: string }
  | { type: "ADD"; payload: Example }
  | { type: "UPDATE"; payload: Example }
  | { type: "REMOVE"; payload: string };

const initialState: ExampleState = {
  items: [],
  total: 0,
  isLoading: false,
  error: null,
};

function exampleReducer(state: ExampleState, action: ExampleAction): ExampleState {
  switch (action.type) {
    case "FETCH_START":
      return { ...state, isLoading: true, error: null };
    case "FETCH_SUCCESS":
      return { ...state, isLoading: false, items: action.payload.items, total: action.payload.total };
    case "FETCH_ERROR":
      return { ...state, isLoading: false, error: action.payload };
    case "ADD":
      return { ...state, items: [action.payload, ...state.items], total: state.total + 1 };
    case "UPDATE":
      return {
        ...state,
        items: state.items.map((item) => (item.id === action.payload.id ? action.payload : item)),
      };
    case "REMOVE":
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.payload),
        total: Math.max(0, state.total - 1),
      };
    default:
      return state;
  }
}

interface ExampleContextValue extends ExampleState {
  fetchExamples: (filters?: ExampleFilters) => Promise<void>;
  addExample: (dto: CreateExampleDto) => Promise<void>;
  editExample: (id: string, dto: UpdateExampleDto) => Promise<void>;
  removeExample: (id: string) => Promise<void>;
}

const ExampleContext = createContext<ExampleContextValue | undefined>(undefined);

export function ExampleProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(exampleReducer, initialState);

  const fetchExamples = useCallback(async (filters?: ExampleFilters) => {
    dispatch({ type: "FETCH_START" });
    try {
      const { data, total } = await exampleService.getExamples(filters);
      dispatch({ type: "FETCH_SUCCESS", payload: { items: data, total } });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load examples";
      dispatch({ type: "FETCH_ERROR", payload: message });
    }
  }, []);

  const addExample = useCallback(async (dto: CreateExampleDto) => {
    const created = await exampleService.createExample(dto);
    dispatch({ type: "ADD", payload: created });
  }, []);

  const editExample = useCallback(async (id: string, dto: UpdateExampleDto) => {
    const updated = await exampleService.updateExample(id, dto);
    dispatch({ type: "UPDATE", payload: updated });
  }, []);

  const removeExample = useCallback(async (id: string) => {
    await exampleService.deleteExample(id);
    dispatch({ type: "REMOVE", payload: id });
  }, []);

  return (
    <ExampleContext.Provider
      value={{ ...state, fetchExamples, addExample, editExample, removeExample }}
    >
      {children}
    </ExampleContext.Provider>
  );
}

export function useExampleContext(): ExampleContextValue {
  const context = useContext(ExampleContext);
  if (!context) {
    throw new Error("useExampleContext must be used within an ExampleProvider");
  }
  return context;
}
