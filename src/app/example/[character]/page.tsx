"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";

import { GET_CHARACTER_DETAIL } from "@actions/example.action";
import { Card } from "@components/ui/card/card.component";
import { Spinner } from "@components/ui/spinner/spinner.component";
import { Title } from "@components/ui/title/title.component";
import { errorSelector, loadingSelector, selectedCharacterSelector } from "@selectors/example.selector";
import { useSelector } from "react-redux";
import { useAppDispatch } from "@store";

const ExampleDetail = () => {
  const { character: id } = useParams<{ character: string }>();
  const dispatch = useAppDispatch();
  const character = useSelector(selectedCharacterSelector);
  const isLoading = useSelector(loadingSelector);
  const error = useSelector(errorSelector);

  useEffect(() => {
    if (!isLoading || id != String(character?.id))
      dispatch(GET_CHARACTER_DETAIL(id));
  }, [dispatch, id]);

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
