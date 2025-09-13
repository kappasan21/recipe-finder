import React, { useEffect, useMemo, useRef, useState } from "react";

/**
 * Recipe Finder – Professional React Sample
 * API: TheMealDB (no auth)
 * Endpoints used:
 *  - Filter by ingredient: https://www.themealdb.com/api/json/v1/1/filter.php?i=INGREDIENT
 *  - Lookup by ID:       https://www.themealdb.com/api/json/v1/1/lookup.php?i=ID
 *  - Random meal:        https://www.themealdb.com/api/json/v1/1/random.php
 */

/** Utils **/
const API = "https://www.themealdb.com/api/json/v1/1";

/**
 * Extract ingredients + measures from a TheMealDB meal object
 */
function extractIngredients(meal) {
  const items = [];
  for (let i = 1; i <= 20; i++) {
    const ing = meal[`strIngredient${i}`];
    const mea = meal[`strMeasure${i}`];
    if (ing && ing.trim()) items.push({ ingredient: ing.trim(), measure: (mea || "").trim() });
  }
  return items;
}

/**
 * Local storage hook with JSON serialization
 */
function useLocalStorage(key, initial) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : (typeof initial === "function" ? initial() : initial);
    } catch {
      return typeof initial === "function" ? initial() : initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {}
  }, [key, state]);
  return [state, setState];
}

/**
 * Small helper for class names
 */
function cx(...args) {
  return args.filter(Boolean).join(" ");
}

/** Reusable UI primitives (Tailwind only) **/
const Button = ({ as: Tag = "button", className, children, ...rest }) => (
  <Tag
    className={cx(
      "inline-flex items-center justify-center rounded-2xl px-4 py-2 text-sm font-medium shadow-sm",
      "transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2",
      "bg-black text-white hover:bg-gray-800 focus:ring-black",
      className
    )}
    {...rest}
  >
    {children}
  </Tag>
);

const Input = ({ className, ...rest }) => (
  <input
    className={cx(
      "w-full rounded-2xl border border-gray-300 bg-white px-4 py-2 text-sm shadow-sm",
      "placeholder:text-gray-400 focus:border-black focus:outline-none focus:ring-2 focus:ring-black/20",
      className
    )}
    {...rest}
  />
);

const Badge = ({ children, className }) => (
  <span className={cx("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-gray-100 text-gray-700", className)}>
    {children}
  </span>
);

const Card = ({ children, className, ...rest }) => (
  <div className={cx("rounded-2xl border border-gray-200 bg-white shadow-sm", className)} {...rest}>
    {children}
  </div>
);

const CardHeader = ({ children, className }) => (
  <div className={cx("p-3 sm:p-4", className)}>{children}</div>
);

const CardMedia = ({ src, alt, ratio = "aspect-[4/3]", className }) => (
  <div className={cx(ratio, "w-full overflow-hidden rounded-t-2xl bg-gray-50", className)}>
    {src ? (
      <img src={src} alt={alt} className="h-full w-full object-cover" loading="lazy" />
    ) : (
      <div className="flex h-full w-full items-center justify-center text-gray-400">No image</div>
    )}
  </div>
);

const Modal = ({ open, onClose, children, title }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />
      <div role="dialog" aria-modal="true" className="relative z-10 w-full max-w-3xl rounded-3xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b p-4 sm:p-6">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-full p-2 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-black/20">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="h-5 w-5"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18 18 6M6 6l12 12"/></svg>
          </button>
        </div>
        <div className="max-h-[75vh] overflow-y-auto p-4 sm:p-6">{children}</div>
      </div>
    </div>
  );
};

const EmptyState = ({ title, subtitle, action }) => (
  <div className="flex flex-col items-center justify-center gap-2 rounded-3xl border border-dashed border-gray-300 bg-white p-10 text-center">
    <div className="text-6xl">🍳</div>
    <h3 className="text-lg font-semibold">{title}</h3>
    {subtitle && <p className="max-w-lg text-sm text-gray-600">{subtitle}</p>}
    {action}
  </div>
);

/** Core Components **/
function SearchBar({ value, onChange, onSubmit, onRandom, loading }) {
  const inputRef = useRef(null);
  return (
    <div className="flex w-full flex-col items-stretch gap-3 sm:flex-row">
      <Input
        ref={inputRef}
        placeholder="Search by ingredient (e.g., chicken, beef, tomato)"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") onSubmit();
        }}
        aria-label="Ingredient search input"
      />
      <div className="flex gap-2">
        <Button onClick={onSubmit} disabled={loading} className="w-full sm:w-auto">
          {loading ? "Searching…" : "Search"}
        </Button>
        <Button onClick={onRandom} className="w-full sm:w-auto bg-white text-black border border-gray-300 hover:bg-gray-50">
          Surprise me
        </Button>
      </div>
    </div>
  );
}

function RecipeCard({ meal, onOpen }) {
  return (
    <Card className="group overflow-hidden transition hover:shadow-md">
      <CardMedia src={meal.strMealThumb} alt={meal.strMeal} />
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 text-sm font-semibold sm:text-base">{meal.strMeal}</h3>
          <button
            onClick={() => onOpen(meal.idMeal)}
            className="rounded-full p-2 text-gray-500 hover:bg-gray-100 hover:text-black focus:outline-none focus:ring-2 focus:ring-black/20"
            aria-label="View details"
            title="View details"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="h-5 w-5"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6A2.25 2.25 0 0 0 5.25 5.25v13.5A2.25 2.25 0 0 0 7.5 21h9.75M12 9h6.75M12 13.5h6.75M12 18h6.75"/></svg>
          </button>
        </div>
      </CardHeader>
    </Card>
  );
}

function RecipeGrid({ meals, onOpen }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {meals.map((m) => (
        <RecipeCard key={m.idMeal} meal={m} onOpen={onOpen} />
      ))}
    </div>
  );
}

function DetailContent({ meal, onToggleFavorite, isFavorite }) {
  const ingredients = useMemo(() => extractIngredients(meal), [meal]);
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row">
        <img src={meal.strMealThumb} alt={meal.strMeal} className="h-48 w-full rounded-2xl object-cover sm:h-56 sm:w-80" />
        <div className="flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-xl font-semibold">{meal.strMeal}</h3>
            {meal.strCategory && <Badge>{meal.strCategory}</Badge>}
            {meal.strArea && <Badge>{meal.strArea}</Badge>}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button className="bg-white text-black ring-1 ring-inset ring-gray-300 hover:bg-gray-50" as="a" href={meal.strSource || `https://www.google.com/search?q=${encodeURIComponent(meal.strMeal)}`} target="_blank" rel="noreferrer">
              Source
            </Button>
            {meal.strYoutube && (
              <Button className="bg-red-600 hover:bg-red-700" as="a" href={meal.strYoutube} target="_blank" rel="noreferrer">
                Watch on YouTube
              </Button>
            )}
            <Button onClick={onToggleFavorite} className={cx(isFavorite ? "bg-amber-500 hover:bg-amber-600" : "bg-black hover:bg-gray-800")}>{isFavorite ? "Remove Favorite" : "Save to Favorites"}</Button>
          </div>
        </div>
      </div>

      <section>
        <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-600">Ingredients</h4>
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {ingredients.map((it, idx) => (
            <li key={idx} className="flex items-start gap-2 rounded-xl bg-gray-50 p-2 text-sm">
              <span className="min-w-24 rounded-lg bg-white px-2 py-1 text-center font-medium shadow-sm">{it.measure || "to taste"}</span>
              <span className="pt-1">{it.ingredient}</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-600">Instructions</h4>
        <p className="whitespace-pre-wrap rounded-2xl bg-gray-50 p-4 leading-relaxed">{meal.strInstructions}</p>
      </section>
    </div>
  );
}

/** Main App **/
export default function RecipeFinderApp() {
  const [query, setQuery] = useState("");
  const [meals, setMeals] = useState([]); // results from filter endpoint
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [selectedId, setSelectedId] = useState(null); // id for details modal
  const [selectedMeal, setSelectedMeal] = useState(null); // full meal object
  const [detailLoading, setDetailLoading] = useState(false);

  const [favorites, setFavorites] = useLocalStorage("recipe-favorites", []);

  // For cancellation of in-flight searches
  const searchAbortRef = useRef(null);

  async function search() {
    const term = query.trim();
    if (!term) return;
    setLoading(true);
    setError("");

    // abort any previous request
    if (searchAbortRef.current) searchAbortRef.current.abort();
    const controller = new AbortController();
    searchAbortRef.current = controller;

    try {
      const res = await fetch(`${API}/filter.php?i=${encodeURIComponent(term)}`, { signal: controller.signal });
      if (!res.ok) throw new Error(`Search failed: ${res.status}`);
      const data = await res.json();
      const list = data.meals || [];
      setMeals(list);
      if (list.length === 0) setError("No recipes found for that ingredient.");
    } catch (e) {
      if (e.name !== "AbortError") setError(e.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function fetchDetails(id) {
    setDetailLoading(true);
    try {
      const res = await fetch(`${API}/lookup.php?i=${id}`);
      if (!res.ok) throw new Error(`Details failed: ${res.status}`);
      const data = await res.json();
      const meal = data.meals?.[0] || null;
      setSelectedMeal(meal);
    } catch (e) {
      console.error(e);
    } finally {
      setDetailLoading(false);
    }
  }

  function openDetails(id) {
    setSelectedId(id);
    setSelectedMeal(null);
    fetchDetails(id);
  }

  function closeDetails() {
    setSelectedId(null);
    setSelectedMeal(null);
  }

  async function randomRecipe() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API}/random.php`);
      if (!res.ok) throw new Error(`Random failed: ${res.status}`);
      const data = await res.json();
      const meal = data.meals?.[0];
      if (!meal) throw new Error("No random recipe received.");
      setMeals([{ idMeal: meal.idMeal, strMeal: meal.strMeal, strMealThumb: meal.strMealThumb }]);
      setSelectedId(meal.idMeal);
      setSelectedMeal(meal);
    } catch (e) {
      setError(e.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const isFavorite = (id) => favorites.some((f) => f.idMeal === id);
  const toggleFavorite = (meal) => {
    setFavorites((prev) => {
      const exists = prev.some((f) => f.idMeal === meal.idMeal);
      if (exists) return prev.filter((f) => f.idMeal !== meal.idMeal);
      // store a compact representation
      return [
        { idMeal: meal.idMeal, strMeal: meal.strMeal, strMealThumb: meal.strMealThumb, strCategory: meal.strCategory || "", strArea: meal.strArea || "" },
        ...prev,
      ];
    });
  };

  const [showFavs, setShowFavs] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      <header className="sticky top-0 z-40 w-full border-b bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-black text-white">🍽️</div>
            <div>
              <h1 className="text-lg font-semibold">Recipe Finder</h1>
              <p className="text-xs text-gray-500">Search by ingredient • Powered by TheMealDB</p>
            </div>
          </div>
          <Button className="bg-white text-black ring-1 ring-inset ring-gray-300 hover:bg-gray-50" onClick={() => setShowFavs((s) => !s)}>
            {showFavs ? "Hide Favorites" : `Favorites (${favorites.length})`}
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-8">
        {/* Search */}
        <section className="mb-6">
          <SearchBar
            value={query}
            onChange={setQuery}
            onSubmit={search}
            onRandom={randomRecipe}
            loading={loading}
          />
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        </section>

        {/* Favorites (collapsible) */}
        {showFavs && (
          <section className="mb-8">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-600">Favorites</h2>
            {favorites.length === 0 ? (
              <EmptyState title="No favorites yet" subtitle="Save recipes you love to access them quickly later." />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {favorites.map((m) => (
                  <Card key={m.idMeal} className="overflow-hidden">
                    <CardMedia src={m.strMealThumb} alt={m.strMeal} />
                    <CardHeader>
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        {m.strCategory && <Badge>{m.strCategory}</Badge>}
                        {m.strArea && <Badge>{m.strArea}</Badge>}
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="line-clamp-2 text-sm font-semibold sm:text-base">{m.strMeal}</h3>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => openDetails(m.idMeal)}
                            className="rounded-full p-2 text-gray-500 hover:bg-gray-100 hover:text-black focus:outline-none focus:ring-2 focus:ring-black/20"
                            aria-label="View details"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="h-5 w-5"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6A2.25 2.25 0 0 0 5.25 5.25v13.5A2.25 2.25 0 0 0 7.5 21h9.75M12 9h6.75M12 13.5h6.75M12 18h6.75"/></svg>
                          </button>
                          <button
                            onClick={() => setFavorites((prev) => prev.filter((f) => f.idMeal !== m.idMeal))}
                            className="rounded-full p-2 text-gray-500 hover:bg-gray-100 hover:text-black focus:outline-none focus:ring-2 focus:ring-black/20"
                            aria-label="Remove favorite"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="h-5 w-5"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18 18 6M6 6l12 12"/></svg>
                          </button>
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Results */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-600">Results</h2>
            {loading && <span className="text-sm text-gray-500">Loading…</span>}
          </div>
          {meals.length === 0 && !loading ? (
            <EmptyState
              title="Search for recipes"
              subtitle="Type an ingredient (like 'chicken' or 'tomato') and press Search, or try the Surprise me button."
              action={<Button onClick={() => { setQuery("chicken"); setTimeout(search, 0); }} className="mt-3 bg-white text-black ring-1 ring-inset ring-gray-300 hover:bg-gray-50">Try 'chicken'</Button>}
            />
          ) : (
            <RecipeGrid meals={meals} onOpen={openDetails} />
          )}
        </section>
      </main>

      {/* Details Modal */}
      <Modal open={Boolean(selectedId)} onClose={closeDetails} title={selectedMeal?.strMeal || "Recipe Details"}>
        {detailLoading && <p className="text-sm text-gray-500">Loading details…</p>}
        {!detailLoading && selectedMeal && (
          <DetailContent
            meal={selectedMeal}
            onToggleFavorite={() => toggleFavorite(selectedMeal)}
            isFavorite={isFavorite(selectedMeal.idMeal)}
          />
        )}
      </Modal>

      <footer className="mx-auto max-w-6xl px-4 py-8 text-center text-xs text-gray-500">
        Data © TheMealDB • Built with React & Tailwind
      </footer>
    </div>
  );
}
