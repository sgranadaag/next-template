import Link from "next/link";

import { Title } from "@components/ui/title/title.component";
import { Card } from "@components/ui/card/card.component";
import { Button } from "@components/ui/button/button.component";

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