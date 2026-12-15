import { resourceImages } from "../../data/resourcesImages.ts";
import type { Recipe } from "../../types/types.ts";
import { formatNumber } from "../../utils/common-fn.ts";

export default function RecipeCard({ recipe }: { recipe: Recipe }) {
  const { outputResource, inputs } = recipe;
  const productImage = resourceImages[outputResource.imageKey];

  return (
    <article className="card h-100">
      <header className="card-header d-flex align-items-center gap-3 py-3">
        {productImage && (
          <img src={productImage} alt="" width={40} height={40} />
        )}
        <div>
          <h2 className="h5 mb-1">{outputResource.name}</h2>
          <div className="small text-body-secondary">{recipe.name}</div>
        </div>
      </header>
      {inputs.length === 0 ? (
        <p className="card-body text-body-secondary mb-0">
          Ингредиенты не требуются
        </p>
      ) : (
        <table className="table table-borderless align-middle mb-0">
          <thead className="small">
            <tr>
              <th scope="col" className="px-3 text-body-secondary">
                Ингредиент
              </th>
              <th scope="col" className="px-3 text-body-secondary text-end">
                Количество
              </th>
            </tr>
          </thead>
          <tbody>
            {inputs.map(({ resource, amount }) => {
              const image = resourceImages[resource.imageKey];
              return (
                <tr key={resource.id}>
                  <th scope="row" className="px-3 fw-normal">
                    <span className="d-flex align-items-center gap-2">
                      {image && (
                        <img src={image} alt="" width={24} height={24} />
                      )}
                      {resource.name}
                    </span>
                  </th>
                  <td className="px-3 text-end text-nowrap">
                    {formatNumber(amount)} ед.
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </article>
  );
}
