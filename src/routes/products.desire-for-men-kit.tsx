import { createFileRoute } from "@tanstack/react-router";
import { MenKitPage } from "@/components/desire/kit/MenKitPage";

export const Route = createFileRoute("/products/desire-for-men-kit")({
  head: () => ({
    meta: [
      { title: "Desire for Men, Boost Daily Natural Testosterone Support" },
      {
        name: "description",
        content:
          "Desire for Men: 2 sugar-free chocolate gummies a day to support healthy testosterone, energy, stamina and focus. Choose 1, 2 or 3 bottles, with cash on delivery and free, discreet shipping.",
      },
      { property: "og:title", content: "Desire for Men Starter Kit" },
      {
        property: "og:description",
        content: "Daily natural testosterone support in 2 chocolate gummies. Free, discreet shipping.",
      },
    ],
  }),
  component: MenKitPage,
});
