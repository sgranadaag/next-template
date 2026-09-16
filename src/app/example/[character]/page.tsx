"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";

import { GET_CHARACTER_DETAIL } from "@actions/example.action";
import { Spinner } from "@common/ui/spinner.component";
import { errorSelector, loadingSelector, selectedCharacterSelector } from "@selectors/example.selector";
import { useSelector } from "react-redux";
import { useAppDispatch } from "@store";
import { Detail } from "./_components/detail.component";

const ExampleDetail = () => {
  const { character: id } = useParams<{ character: string }>();
  const dispatch = useAppDispatch();
  const character = useSelector(selectedCharacterSelector);
  const isLoading = useSelector(loadingSelector);
  const error = useSelector(errorSelector);

  useEffect(() => {
    if (id !== String(character?.id)) dispatch(GET_CHARACTER_DETAIL(id));
  }, [dispatch, id, character?.id]);

  return (
    <div className="example-detail">
      {isLoading && <Spinner />}
      {error && <p>{error}</p>}

      {character && <Detail character={character} />}
    </div>
  );
};

export default ExampleDetail;
