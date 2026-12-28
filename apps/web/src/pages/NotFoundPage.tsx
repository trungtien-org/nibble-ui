import { PixelArcade404 } from "nibble-ui";
import { useI18n } from "../i18n";
import { useRouter } from "../lib/router";

export function NotFoundPage() {
  const { locale } = useI18n();
  const { navigate } = useRouter();

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col items-center px-4 py-10 sm:px-6 sm:py-14">
      <PixelArcade404
        locale={locale === "vi" ? "vi" : "en"}
        homeHref="/"
        onGoHome={() => navigate("/")}
        className="w-full"
      />
    </div>
  );
}
