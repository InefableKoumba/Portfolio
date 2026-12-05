import en from "../dictionaries/en.json";
import fr from "../dictionaries/fr.json";
import NotFoundView from "@/components/NotFoundView";

export default function NotFound() {
  return <NotFoundView copy={{ en: en.not_found, fr: fr.not_found }} />;
}
