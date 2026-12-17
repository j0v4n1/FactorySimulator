import { useState } from "react";
import { useAppSelector } from "../../store/hook.ts";
import RecipeCard from "./recipe-card.tsx";

export default function RecipesPage() {
  const { recipes, status } = useAppSelector((state) => state.gameSlice);
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();

  function matches(name: string) {
    return name.toLowerCase().includes(query);
  }

  const visibleRecipes = recipes.filter(
    (recipe) =>
      matches(recipe.name) ||
      matches(recipe.outputResource.name) ||
      recipe.inputs.some(({ resource }) => matches(resource.name)),
  );

  return (
    <main className="page-scroll-common flex-grow-1" style={{ minWidth: 0 }}>
      <div className="container-fluid px-0 py-4">
        <header className="mb-4">
          <h1 className="h3 mb-2">Recipes</h1>
          <p className="text-body-secondary">
            Ingredients are listed per machine cycle.
            Output depends on machine performance.
          </p>
          <input
            type="search"
            className="form-control"
            placeholder="Search by recipe, product or ingredient"
            aria-label="Search by recipe, product or ingredient"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </header>
        {status === "failed" ? (
          <p role="alert">Could not load recipes.</p>
        ) : status !== "succeeded" ? (
          <p role="status">Loading recipes…</p>
        ) : visibleRecipes.length === 0 ? (
          <p role="status">No recipes found.</p>
        ) : (
          <div className="row row-cols-1 row-cols-lg-2 row-cols-xxl-3 g-3">
            {visibleRecipes.map((recipe) => (
              <div className="col" key={recipe.id}>
                <RecipeCard recipe={recipe} />
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
