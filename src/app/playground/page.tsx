import Playground from "./Playground";

// ?url= comes from the home page form and example cards.
export default async function PlaygroundPage({
  searchParams,
}: {
  searchParams: Promise<{ url?: string | string[] }>;
}) {
  const { url } = await searchParams;
  return <Playground initialUrl={typeof url === "string" ? url : ""} />;
}
