"use client";

import { Card } from "@components/ui/card/card.component";
import { Spinner } from "@components/ui/spinner/spinner.component";
import { Title } from "@components/ui/title/title.component";
import type { Character } from "@shared/example/example.types";

// This branch has no state manager wired up. A forked stable/* branch reads
// these values from its state layer's public interface instead (e.g.
// `useSelector(selectedCharacterSelector)` for Redux), dispatching a fetch
// keyed off the `character` route param (`useParams<{ character: string }>()`
// from "next/navigation") — see .claude/rules/state-layer.md for the contract.
const character = null as Character | null;
const isLoading = false;
const error = null as string | null;

const ExampleDetail = () => {
  return (
    <div className="example-detail">
      {isLoading && <Spinner />}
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
