import type { Metadata } from "next";
import ListeningRoom from "./ListeningRoom";

export const metadata: Metadata = { title: "The Listening Room" };

export default function Page() {
  return <ListeningRoom />;
}
