import { useState } from "react";
import { useAppSelector } from "../../store/hook.ts";
import RecipeCard from "./recipe-card.tsx";

export default function RecipesPage() {
  const { recipes, status } = useAppSelector((state) => state.gameSlice);
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase().replaceAll("ё", "е");

  function matches(name: string) {
    return name.toLowerCase().replaceAll("ё", "е").includes(query);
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
          <h1 className="h3 mb-2">Рецепты</h1>
          <p className="text-body-secondary">
            Расход сырья за один рабочий цикл одной единицы оборудования. Объём
            выпуска зависит от производительности оборудования.
          </p>
          <input
            type="search"
            className="form-control"
            placeholder="Поиск по рецепту, продукту или ингредиенту"
            aria-label="Поиск по рецепту, продукту или ингредиенту"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </header>
        {status === "failed" ? (
          <p role="alert">Не удалось загрузить рецепты.</p>
        ) : status !== "succeeded" ? (
          <p role="status">Загрузка рецептов…</p>
        ) : visibleRecipes.length === 0 ? (
          <p role="status">Рецепты не найдены.</p>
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
