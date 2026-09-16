"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";

import { Spinner } from "@common/ui/spinner.component";
import { useExampleContext } from "@context/example.context";
import { errorSelector, loadingSelector, selectedCharacterSelector } from "@selectors/example.selector";
import { Detail } from "./_components/detail.component";

const ExampleDetail = () => {
  const { character: id } = useParams<{ character: string }>();
  const { state, fetchCharacterDetail } = useExampleContext();

  const character = selectedCharacterSelector(state);
  const isLoading = loadingSelector(state);
  const error = errorSelector(state);

  useEffect(() => {
    if (id !== String(character?.id)) fetchCharacterDetail(id);
  }, [fetchCharacterDetail, id, character?.id]);

  return (
    <div className="example-detail">
      {isLoading && <Spinner />}
      {error && <p>{error}</p>}

      {character && <Detail character={character} />}
    </div>
  );
};

export default ExampleDetail;
