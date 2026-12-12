import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { NovaProductCard, type NovaProduct } from "./nova-product-card";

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

const base: NovaProduct = {
  id: 7,
  name: "Nova Phone X",
  image: "https://res.cloudinary.com/demo/image/upload/phone.png",
  price: 900,
  stock: 5,
  rating: 4.5,
  reviewCount: 12,
  discount: 10,
  isNew: true,
};

describe("NovaProductCard", () => {
  it("links to the product without prefetching it", () => {
    render(<NovaProductCard p={base} />);

    const links = screen.getAllByRole("link");
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link).toHaveAttribute("href", "/products/Nova-Phone-X.7");
      expect(link).toHaveAttribute("data-prefetch", "false");
    }
    expect(screen.getByText("Save 10%")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View product" })).toBeInTheDocument();
  });

  it("shows the out-of-stock state", () => {
    render(<NovaProductCard p={{ ...base, stock: 0, image: "" }} />);

    expect(screen.getByText("Out of stock")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Out of stock" })).toBeDisabled();
  });
});
