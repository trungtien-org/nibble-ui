import { Badge, Button } from "nibble-ui";
import { useI18n } from "../i18n";
import { Link } from "../lib/router";

export function NotFoundPage() {
  const { t } = useI18n();

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <div className="nb-frame w-full space-y-4 p-8">
        <Badge variant="danger">{t.notFound.code}</Badge>
        <h1 className="nb-font-display text-3xl font-bold">{t.notFound.title}</h1>
        <p className="text-sm leading-relaxed text-[var(--nb-muted)]">
          {t.notFound.desc}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/" className="no-underline">
            <Button>{t.notFound.goHome}</Button>
          </Link>
          <Link to="/docs" className="no-underline">
            <Button variant="outline">{t.notFound.goDocs}</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
