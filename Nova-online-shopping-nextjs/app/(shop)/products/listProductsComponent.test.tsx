import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { ProductListItem } from "@/app/lib/definitions";
import ListProductsComponent from "./listProductsComponent";

vi.mock("next/link", () => ({
  default: ({
    href,
    prefetch,
    children,
    ...rest
  }: {
    href: string;
    prefetch?: boolean;
    children: ReactNode;
  }) => (
    <a href={href} data-prefetch={String(prefetch)} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock("@/app/ui/shared/safe-image", () => ({
  SafeImage: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} />,
}));

vi.mock("@/app/ui/wishlist/wishlist-heart-button", () => ({
  default: () => <button type="button">wishlist</button>,
}));

vi.mock("@/app/ui/nova/reveal", () => ({
  Reveal: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

const products = [
  {
    id: 1,
    name: "Nova Tab",
    image: "https://res.cloudinary.com/demo/image/upload/tab.png",
    price: 500,
    stock: 3,
    rate: 4,
    reviewCount: 2,
    discount: 20,
    isNew: false,
  },
  {
    id: 2,
    name: "Nova Buds",
    image: "",
    price: 80,
    stock: 0,
  },
] as unknown as ProductListItem[];

describe("ListProductsComponent", () => {
  it("shows an empty state when nothing matches", () => {
    render(<ListProductsComponent products={[]} viewMode="grid" />);

    expect(screen.getByText("No matching products")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Clear filters" })).toHaveAttribute(
      "href",
      "/products",
    );
  });

  it("renders list view links without prefetch", () => {
    render(<ListProductsComponent products={products} viewMode="list" />);

    const productLinks = screen
      .getAllByRole("link")
      .filter((link) => link.getAttribute("href")?.startsWith("/products/"));
    expect(productLinks.length).toBeGreaterThan(0);
    for (const link of productLinks) {
      expect(link).toHaveAttribute("data-prefetch", "false");
    }
    expect(screen.getByText("Save 20%")).toBeInTheDocument();
    expect(screen.getAllByText("Out of stock").length).toBeGreaterThan(0);
  });

  it("renders grid view with product cards", () => {
    render(<ListProductsComponent products={products} viewMode="grid" />);

    expect(screen.getByRole("link", { name: "Nova Tab" })).toHaveAttribute(
      "data-prefetch",
      "false",
    );
    expect(screen.getByRole("link", { name: "Nova Buds" })).toBeInTheDocument();
  });
});
