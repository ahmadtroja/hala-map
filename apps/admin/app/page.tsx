import { t, SEED_VENUES } from "@wain/shared";

export default function Home() {
  return (
    <main dir="rtl">
      <h1>{t("app_name")} — لوحة التحكم</h1>
      <p>{SEED_VENUES.length} venues (demo)</p>
    </main>
  );
}
