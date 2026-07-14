"use client";

import Link from "next/link";

import { Card } from "@components/ui/card/card.component";
import { Title } from "@components/ui/title/title.component";
import { useCharacters } from "@hooks/useCharacters.hook";

const Example = () => {
  const { characters, isLoading, error } = useCharacters();

  return (
    <div className="example">
      <Title>Soy el ejemplo</Title>

      {isLoading && <p>Loading...</p>}
      {error && <p>{error}</p>}

      <div className="example__grid">
        {characters.map((character) => (
          <Link key={character.id} href={`/example/${character.id}`}>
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