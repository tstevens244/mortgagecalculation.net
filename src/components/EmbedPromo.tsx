import { Link } from "react-router-dom";
import { Code2 } from "lucide-react";
import { WIDGET_PATH } from "@/lib/embeds";

/** "Put this calculator on your website" link under an embeddable calculator. */
const EmbedPromo = ({ name }: { name: string }) => (
  <p className="mx-auto mt-4 flex max-w-3xl items-center justify-center gap-1.5 text-center text-sm text-muted-foreground">
    <Code2 className="h-4 w-4 shrink-0" aria-hidden="true" />
    <span>
      Have a website? <Link to={WIDGET_PATH} className="font-medium text-primary hover:underline">Add this {name} to it for free</Link>.
    </span>
  </p>
);

export default EmbedPromo;
