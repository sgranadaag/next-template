"use client";

import { useCallback, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";

import { GET_CHARACTERS } from "@actions/example.action";
import { Card } from "@common/ui/card.component";
import { Spinner } from "@common/ui/spinner.component";
import { EXAMPLE_SCHEMA } from "@schemas/example.schema";
import { Intro } from "./_components/intro.component";
import { charactersSelector, errorSelector, loadingSelector } from "@selectors/example.selector";
import { useSelector } from "react-redux";
import { useAppDispatch } from "@store";
import { CLEAR_SELECTED_CHARACTER } from "@slices/example.slice";

const Example = () => {
  const dispatch = useAppDispatch();
  const characters = useSelector(charactersSelector);
  const isLoading = useSelector(loadingSelector);
  const error = useSelector(errorSelector);

  const clearSelectedCharacter = useCallback(() => {
    dispatch(CLEAR_SELECTED_CHARACTER());
  }, [dispatch]);

  useEffect(() => {
    if (characters.length === 0) dispatch(GET_CHARACTERS());
  }, [dispatch, characters.length]);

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
