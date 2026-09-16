import type { ReactElement } from "react";
import Image from "next/image";
import Link from "next/link";

import { Card } from "@common/ui/card.component";
import { EXAMPLE_SCHEMA } from "@schemas/example.schema";
import type { Character } from "@shared/example/example.types";
import { Intro } from "./_components/intro.component";

const characters = [] as Character[];

const Example = (): ReactElement => {
  return (
    <div className="example">
      <Intro schema={EXAMPLE_SCHEMA} />

      <div className="example__grid">
        {characters.map((character) => (
          <Link key={character.id} href={`/example/${character.id}`}>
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
