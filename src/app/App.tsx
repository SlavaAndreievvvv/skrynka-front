import { useSyncExternalStore } from "react";
import { RouterProvider } from "react-router/dom";
import { getLocale, subscribeToLocale } from "#i18n/index.ts";
import { router } from "./router/router.tsx";

export const App = () => {
  const locale = useSyncExternalStore(subscribeToLocale, getLocale);

  return <RouterProvider key={locale} router={router} />;
};
