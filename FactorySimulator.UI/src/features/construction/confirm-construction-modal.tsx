import "./confirm-construction-modal.css";
import api from "../../utils/api.ts";
import * as React from "react";
import { useRef } from "react";
import { useAppDispatch } from "../../store/hook.ts";
import {
    addEnergyStation,
    addEnterprise,
} from "../../store/slices/corporation-slice.ts";
import {
    ConstructionCategory,
    type Deposit,
    type Enterprise,
    type Equipment,
    type Recipe,
} from "../../types/types.ts";
import { formatNumber } from "../../utils/common-fn.ts";
import type { AxiosResponse } from "axios";
import { addDepositEnterpriseId } from "../../store/slices/game-slice.ts";

type ModalProps = {
    category: ConstructionCategory;
    employees: number;
    equipmentCount: number;
    equipment: Equipment;
    maintenance: number;
    powerConsumption: number;
    production: number;
    totalCost: number;
    constructionId: string;
    recipe: Recipe;
    depositId: string | null;
    setRecipe: React.Dispatch<React.SetStateAction<Recipe | null>>;
    setDeposit: React.Dispatch<React.SetStateAction<Deposit | null>>;
};

export default function ConfirmConstructionModal({
    category,
    employees,
    equipment,
    equipmentCount,
    maintenance,
    powerConsumption,
    production,
    totalCost,
    constructionId,
    recipe,
    depositId,
    setRecipe,
    setDeposit,
}: ModalProps) {
    const dispatch = useAppDispatch();

    const modalRef = useRef<HTMLDivElement>(null);

    const buildEnterprise = () => {
        if (typeof recipe !== "string") {
            api.post("/api/constructions/build", {
                constructionId,
                equipmentCount,
                employees,
                recipeId: recipe.id,
                equipmentId: equipment.id,
                depositId,
                warehouseId: null,
            })
                .then((response: AxiosResponse<Enterprise>) => {
                    if (category === ConstructionCategory.Energy) {
                        dispatch(addEnergyStation(response.data));
                    } else {
                        dispatch(addEnterprise(response.data));
                    }
                    if (depositId !== null) {
                        dispatch(
                            addDepositEnterpriseId({
                                depositId,
                                enterpriseId: response.data.id,
                            }),
                        );
                    }
                    setRecipe(null);
                    setDeposit(null);

                    if (modalRef.current) {
                        modalRef.current
                            .querySelector<HTMLButtonElement>(
                                '[data-bs-dismiss="modal"]',
                            )
                            ?.click();
                    }
                })
                .catch(() => {
                    // The global interceptor already logged the error.
                });
        }
    };

    return (
        <div
            ref={modalRef}
            className="modal fade"
            id="exampleModal"
            tabIndex={-1}
            aria-labelledby="exampleModalLabel"
            aria-hidden="true"
        >
            <div className="modal-dialog">
                <div className="modal-content">
                    <div className="modal-header">
                        <h1 className="modal-title fs-5" id="exampleModalLabel">
                            Confirm construction
                        </h1>
                        <button
                            type="button"
                            className="btn-close"
                            data-bs-dismiss="modal"
                            aria-label="Close"
                        ></button>
                    </div>
                    <div className="modal-body">
                        <div>Recipe: {recipe.name}</div>
                        <div>Employees: {employees}</div>
                        <div>Machines: {equipmentCount}</div>
                        <div>
                            Monthly operating cost:{" "}
                            ${formatNumber(maintenance)}/month
                        </div>
                        <div>Power consumption: {powerConsumption} kW</div>
                        <div>Output: {production} units/h</div>
                        <div>
                            Total cost: ${formatNumber(totalCost)}
                        </div>
                    </div>
                    <div className="modal-footer">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            data-bs-dismiss="modal"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={buildEnterprise}
                            type="submit"
                            className="btn btn-primary"
                        >
                            Start construction
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
