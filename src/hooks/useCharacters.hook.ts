"use client";

import { useEffect, useState } from "react";

import { exampleService } from "@services/example.service";
import type { Character } from "@shared/services/example/character.types";

export function useCharacters() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    exampleService
      .getCharacters()
      .then(setCharacters)
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Failed to load characters");
      })
      .finally(() => setIsLoading(false));
  }, []);

  return { characters, isLoading, error };
}
