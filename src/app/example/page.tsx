"use client";

import { useCallback, useEffect } from "react";
import Link from "next/link";

import { GET_CHARACTERS } from "@actions/example.action";
import { Card } from "@components/ui/card/card.component";
import { Spinner } from "@components/ui/spinner/spinner.component";
import { Title } from "@components/ui/title/title.component";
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
    dispatch(CLEAR_SELECTED_CHARACTER())
  }, [])

  useEffect(() => {
    if (!isLoading && characters.length == 0)
      dispatch(GET_CHARACTERS());
  }, [dispatch]);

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
