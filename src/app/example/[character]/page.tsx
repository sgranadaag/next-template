"use client";

import { useParams } from "next/navigation";

import { Card } from "@components/ui/card/card.component";
import { Title } from "@components/ui/title/title.component";
import { useCharacter } from "@hooks/useCharacter.hook";

const ExampleDetail = () => {
  const { character: id } = useParams<{ character: string }>();
  const { character, isLoading, error } = useCharacter(id);

  return (
    <div className="example-detail">
      {isLoading && <p>Loading...</p>}
      {error && <p>{error}</p>}

      {character && (
        <Card className="example-detail__card">
          <img className="example-detail__image" src={character.image} alt={character.name} />
          <Title>{character.name}</Title>
          <p className="example-detail__description">
            {character.species} · {character.status} · {character.gender}
          </p>
          <p className="example-detail__description">Origin: {character.origin.name}</p>
          <p className="example-detail__description">Last known location: {character.location.name}</p>
        </Card>
      )}
    </div>
  );
};

export default ExampleDetail;
