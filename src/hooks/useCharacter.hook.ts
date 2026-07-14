"use client";

import { useEffect, useState } from "react";

import { exampleService } from "@services/example.service";
import type { Character } from "@shared/services/example/character.types";

export function useCharacter(id: string) {
  const [character, setCharacter] = useState<Character | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    exampleService
      .getCharacterById(id)
      .then(setCharacter)
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Failed to load character");
      })
      .finally(() => setIsLoading(false));
  }, [id]);

  return { character, isLoading, error };
}
