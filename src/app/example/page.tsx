"use client";

import { useEffect } from "react";
import Link from "next/link";

import { Card } from "@components/ui/card/card.component";
import { Spinner } from "@components/ui/spinner/spinner.component";
import { Title } from "@components/ui/title/title.component";
import { useExampleContext } from "@context/example.context";

const Example = () => {
  const { characters, loading: isLoading, error, fetchCharacters, clearSelectedCharacter } = useExampleContext();

  useEffect(() => {
    if (!isLoading && characters.length == 0)
      fetchCharacters();
  }, [fetchCharacters]);

  return (
    <div className="example">
      <Title>Soy el ejemplo</Title>

      {isLoading && <Spinner />}
      {error && <p>{error}</p>}

      <div className="example__grid">
        {characters.map((character) => (
          <Link key={character.id} href={`/example/${character.id}`} onClick={clearSelectedCharacter}>
            <Card className="example__card">
              <img className="example__image" src={character.image} alt={character.name} />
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
