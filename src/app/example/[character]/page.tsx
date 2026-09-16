import type { ReactElement } from "react";

import type { Character } from "@shared/example/example.types";
import { Detail } from "./_components/detail.component";

const character = null as Character | null;

const ExampleDetail = (): ReactElement => {
  return <div className="example-detail">{character && <Detail character={character} />}</div>;
};

export default ExampleDetail;
