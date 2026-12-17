import { getSettings } from "@/lib/settings";
import Logo from "./Logo";

// Server component: the logo from settings (falls back to the built-in mark)
export default async function SiteLogo() {
  let url = "";
  try {
    url = (await getSettings()).logo_url;
  } catch {}
  return <Logo url={url} />;
}
