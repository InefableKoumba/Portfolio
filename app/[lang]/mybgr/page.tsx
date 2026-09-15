import { redirect } from "next/navigation";
import { locales } from "../dictionaries";

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default function MyBGRRedirectPage() {
  redirect("https://play.google.com/store/apps/details?id=com.franzer.mybgr");
}
