"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";

import { Card } from "@common/ui/card.component";
import { Spinner } from "@common/ui/spinner.component";
import { useExampleContext } from "@context/example.context";
import { EXAMPLE_SCHEMA } from "@schemas/example.schema";
import { charactersSelector, errorSelector, loadingSelector } from "@selectors/example.selector";
import { Intro } from "./_components/intro.component";

const Example = () => {
  const { state, fetchCharacters, clearSelectedCharacter } = useExampleContext();

  const characters = charactersSelector(state);
  const isLoading = loadingSelector(state);
  const error = errorSelector(state);

  useEffect(() => {
    if (characters.length === 0) fetchCharacters();
  }, [fetchCharacters, characters.length]);

  return (
    <div className="example">
      <Intro schema={EXAMPLE_SCHEMA} />

      {isLoading && <Spinner />}
      {error && <p>{error}</p>}

      <div className="example__grid">
        {characters.map((character) => (
          <Link key={character.id} href={`/example/${character.id}`} onClick={clearSelectedCharacter}>
            <Card className="example__card">
              <Image
                className="example__image"
                src={character.image}
                alt={character.name}
                width={300}
                height={300}
              />
              <h3 className="example__name">{character.name}</h3>
              <p className="example__description">
                {character.species} · {character.status}
              </p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Example;
