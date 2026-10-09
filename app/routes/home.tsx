import Button from "~/components/Button";
import "./home.css";

export function meta() {
  const title = "POD";
  const description = "POD — site coming soon.";

  return [
    { title },
    { name: "description", content: description },
  ];
}

export default function Home() {
  return (
    <div className="home-page">
      <h1 className="home-page__heading">POD</h1>
      <p>The site is under construction.</p>
      <Button variant="primary">Get in touch</Button>
    </div>
  );
}
