import { resourceImages } from "../../data/resourcesImages.ts";
import type { Recipe } from "../../types/types.ts";
import { formatNumber } from "../../utils/common-fn.ts";

type RecipeIngredientsTableProps = {
  inputs: Recipe["inputs"];
  equipmentCount: number;
};

export default function RecipeIngredientsTable({
  inputs,
  equipmentCount,
}: RecipeIngredientsTableProps) {
  if (inputs.length === 0) return null;

  return (
    <table className="table align-middle mb-3">
      <caption className="caption-top text-body fs-5 fw-semibold px-3">
        Необходимые ингредиенты
      </caption>
      <thead>
        <tr>
          <th scope="col" className="px-3">
            Ресурс
          </th>
          <th scope="col" className="px-3 text-end">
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
                  {image && <img src={image} alt="" width={24} height={24} />}
                  {resource.name}
                </span>
              </th>
              <td className="px-3 text-end text-nowrap">
                {formatNumber(amount * equipmentCount)} ед./ч
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
