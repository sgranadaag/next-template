import Link from "next/link";

import { Title } from "@common/ui/title.component";
import { Card } from "@common/ui/card.component";
import { Button } from "@common/ui/button.component";

const HomePage = () => {

  return (
    <div className="home-page">
      <Card className="home-page__card">
        <Title>Prueba</Title>
        <section className="home-page__actions">
          <Link href="/example">
            <Button>Go to example</Button>
          </Link>
        </section>
      </Card>
    </div>
  );
};

export default HomePage;