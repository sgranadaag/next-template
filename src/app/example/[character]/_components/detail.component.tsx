import type { ReactElement } from "react";
import Image from "next/image";

import { Card } from "@common/ui/card.component";
import { Title } from "@common/ui/title.component";
import type { DetailProps } from "@shared/example/example.types";

const Detail = ({ character }: DetailProps): ReactElement => {
  return (
    <Card className="example-detail__card">
      <Image
        className="example-detail__image"
        src={character.image}
        alt={character.name}
        width={300}
        height={300}
      />
      <Title>{character.name}</Title>
      <p className="example-detail__description">
        {character.species} · {character.status} · {character.gender}
      </p>
      <p className="example-detail__description">Origin: {character.origin.name}</p>
      <p className="example-detail__description">Last known location: {character.location.name}</p>
    </Card>
  );
};

export { Detail };
