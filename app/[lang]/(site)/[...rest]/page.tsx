import { notFound } from "next/navigation";

// Any unknown URL under a locale lands on the themed 404, inside the site shell.
export default function CatchAll() {
  notFound();
}
