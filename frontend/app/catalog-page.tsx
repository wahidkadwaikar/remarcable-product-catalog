"use client";

import { useEffect, useState } from "react";
import { CheckIcon, RotateCcwIcon, SearchIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type NamedCount = { id: number; name: string; product_count: number };
type Product = {
  id: number;
  name: string;
  description: string;
  category: { id: number; name: string };
  tags: { id: number; name: string }[];
};

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"
).replace(/\/$/, "");

async function fetchJson(url: string, signal: AbortSignal) {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error("Request failed");
  return res.json();
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<NamedCount[]>([]);
  const [tags, setTags] = useState<NamedCount[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [optionsError, setOptionsError] = useState("");
  const [productsError, setProductsError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      fetchJson(API_BASE + "/api/categories/", controller.signal),
      fetchJson(API_BASE + "/api/tags/", controller.signal),
    ])
      .then(([categoryData, tagData]) => {
        setCategories(categoryData.categories);
        setTags(tagData.tags);
        setOptionsError("");
      })
      .catch((err) => {
        if (err instanceof Error && err.name === "AbortError") return;
        setOptionsError(
          "Could not load categories and tags. Is the Django API running on " +
            API_BASE +
            "?",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setOptionsLoading(false);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (category) params.set("category", category);
    selectedTags.forEach((tag) => params.append("tags", tag));

    fetchJson(
      API_BASE + "/api/products/?" + params.toString(),
      controller.signal,
    )
      .then((data) => {
        setProducts(data.products);
        setProductsError("");
      })
      .catch((err) => {
        if (err instanceof Error && err.name === "AbortError") return;
        setProductsError(
          "Could not load products. Is the Django API running on " +
            API_BASE +
            "?",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [query, category, selectedTags]);

  const updateSelectedTags = (values: string[]) => {
    setLoading(true);
    setSelectedTags(values);
  };

  const updateQuery = (value: string) => {
    setLoading(true);
    setQuery(value);
  };

  const updateCategory = (value: string) => {
    setLoading(true);
    setCategory(value);
  };

  const clearFilters = () => {
    setLoading(true);
    setQuery("");
    setCategory("");
    setSelectedTags([]);
  };

  const hasActiveFilters =
    query.trim() !== "" || category !== "" || selectedTags.length > 0;
  const error = optionsError || productsError;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">
          Remarcable Product Catalog
        </h1>
      </header>

      <Card className="mb-8">
        <CardContent>
          <form
            onSubmit={(event) => event.preventDefault()}
            className="grid gap-6 md:grid-cols-2"
          >
            <div>
              <Label htmlFor="search" className="mb-2">
                Search by description
              </Label>
              <div className="relative">
                <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="search"
                  type="search"
                  value={query}
                  onChange={(event) => updateQuery(event.target.value)}
                  placeholder="e.g. organic cotton"
                  className="pl-8"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="category" className="mb-2">
                Category
              </Label>
              <Select
                value={category || "all"}
                onValueChange={(value) =>
                  updateCategory(value === "all" ? "" : (value ?? ""))
                }
              >
                <SelectTrigger id="category" className="w-full">
                  <SelectValue>
                    {(value) =>
                      value === "all" || value == null || value === ""
                        ? "All categories"
                        : (categories.find(
                            (item) => String(item.id) === String(value),
                          )?.name ?? String(value))
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  {categories.map((item) => (
                    <SelectItem key={item.id} value={String(item.id)}>
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-2">
              <Label className="mb-2">Tags</Label>
              <ToggleGroup
                multiple
                value={selectedTags}
                onValueChange={(values) => updateSelectedTags(values)}
                aria-label="Filter by tags"
                variant="outline"
                size="sm"
                className="flex flex-wrap"
              >
                {tags.map((tag) => (
                  <ToggleGroupItem
                    key={tag.id}
                    value={String(tag.id)}
                    className="rounded-full aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                  >
                    {selectedTags.includes(String(tag.id)) && (
                      <CheckIcon data-icon="inline-start" />
                    )}
                    {tag.name}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              {tags.length === 0 && (
                <span className="text-sm text-muted-foreground">
                  {optionsLoading
                    ? "Loading tags…"
                    : optionsError
                      ? "Could not load tags."
                      : "No tags available."}
                </span>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {error && (
        <p
          role="alert"
          className="mb-6 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </p>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <p className="text-sm text-muted-foreground">
          {loading
            ? "Loading products…"
            : products.length === 1
              ? "1 product found"
              : products.length + " products found"}
        </p>
        {hasActiveFilters && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={clearFilters}
          >
            <RotateCcwIcon />
            Clear all filters
          </Button>
        )}
      </div>

      {!loading && !productsError && products.length === 0 && (
        <p className="rounded-lg border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
          No products match these filters. Try a different description, category
          or tags.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <Card key={product.id}>
            <CardHeader>
              <CardTitle>{product.name}</CardTitle>
              <CardDescription>{product.description}</CardDescription>
            </CardHeader>
            <CardContent className="mt-auto">
              <Badge>{product.category.name}</Badge>
            </CardContent>
            {product.tags.length > 0 && (
              <CardFooter>
                <div className="flex flex-wrap gap-1.5">
                  {product.tags.map((tag) => (
                    <Badge key={tag.id} variant="secondary">
                      {tag.name}
                    </Badge>
                  ))}
                </div>
              </CardFooter>
            )}
          </Card>
        ))}
      </div>
    </main>
  );
}
