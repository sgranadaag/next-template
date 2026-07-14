"use client";

import { useEffect } from "react";

import { useExampleContext } from "@context/example.context";
import type { ExampleFilters } from "@shared/example.types";

export function useExamples(filters?: ExampleFilters) {
  const { items, total, isLoading, error, fetchExamples, addExample, editExample, removeExample } =
    useExampleContext();

  useEffect(() => {
    fetchExamples(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters?.search]);

  return {
    examples: items,
    total,
    isLoading,
    error,
    addExample,
    editExample,
    removeExample,
    refetch: () => fetchExamples(filters),
  };
}
