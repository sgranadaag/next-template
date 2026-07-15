"use client";

import Link from "next/link";

import { Card } from "@components/ui/card/card.component";
import { Spinner } from "@components/ui/spinner/spinner.component";
import { Title } from "@components/ui/title/title.component";
import type { Character } from "@shared/example/example.types";

// This branch has no state manager wired up. A forked stable/* branch reads
// these values from its state layer's public interface instead (e.g.
// `useSelector(charactersSelector)` for Redux) — see
// .claude/rules/state-layer.md for the contract and
// @actions/@config/api/example.config.ts for the request this should trigger.
const characters: Character[] = [];
const isLoading = false;
const error = null as string | null;

const Example = () => {
  return (
    <div className="example">
      <Title>Soy el ejemplo</Title>

      {isLoading && <Spinner />}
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
