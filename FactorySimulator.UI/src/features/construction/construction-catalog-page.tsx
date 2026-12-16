import "./construction-catalog-page.css";
import { NavLink, useLocation } from "react-router";
import { constructionImages } from "../../data/constructionImages.ts";
import { useAppSelector } from "../../store/hook.ts";
import Badge from "react-bootstrap/Badge";
import {
    type Construction,
    ConstructionCategory,
    type ConstructionLocationState,
} from "../../types/types.ts";
import { useState } from "react";

export default function ConstructionCatalogPage() {
    const constructions = useAppSelector(
        (state) => state.gameSlice.constructions,
    );

    const extractingConstructions = constructions.filter((construction) => {
        return construction.category === ConstructionCategory.Extraction;
    });

    const meltingConstructions = constructions.filter((construction) => {
        return construction.category === ConstructionCategory.Melting;
    });

    const assemblingConstructions = constructions.filter((construction) => {
        return construction.category === ConstructionCategory.Production;
    });

    const energyConstructions = constructions.filter((construction) => {
        return construction.category === ConstructionCategory.Energy;
    });

    const location = useLocation();

    const state = location.state as ConstructionLocationState | null;

    const tabs = [
        { id: "all", label: "Все объекты", constructions: constructions },
        {
            id: "extraction",
            label: "Добыча",
            constructions: extractingConstructions,
        },
        {
            id: "assembly",
            label: "Производство",
            constructions: assemblingConstructions,
        },
        {
            id: "melting",
            label: "Переплавка",
            constructions: meltingConstructions,
        },

        {
            id: "energy",
            label: "Энергетика",
            constructions: energyConstructions,
        },
    ];

    const initialTab = tabs.find((tab) => tab.id === state?.tabId) || tabs[0];

    const [activeTab, setActiveTab] = useState(initialTab.id);
    const currentConstructions =
        tabs.find((tab) => tab.id === activeTab)?.constructions ?? [];

    const buttons = tabs.map((tab) => {
        return (
            <button
                key={tab.id}
                onClick={() => {
                    setActiveTab(tab.id);
                }}
                type="button"
                className={`btn btn-dark mt-1 mb-1 me-1 ${activeTab === tab.id ? "active" : ""}`}
            >
                {tab.label}{" "}
                <Badge bg="secondary">{tab.constructions.length}</Badge>
            </button>
        );
    });

    const cards = (constructions: Construction[]) =>
        constructions.map((card) => {
            return (
                <div key={card.id} className="card">
                    <div className="ratio ratio-1x1 flex-shrink-0">
                        <img
                            src={constructionImages[card.imageKey]}
                            className="card-img-top w-100 object-fit-contain"
                            alt="..."
                        />
                    </div>
                    <div className="card-body">
                        <h5 className="card-title" style={{ minHeight: "2lh" }}>
                            {card.name}
                        </h5>
                        <p className="card-text">
                            {new Intl.NumberFormat("ru-RU").format(card.cost)} ₽
                        </p>
                        <NavLink
                            to={`/construction/${card.id}`}
                            className="btn btn-primary"
                        >
                            Подробнее
                        </NavLink>
                    </div>
                </div>
            );
        });

    return (
        <div className="wrapper">
            <div className="form-floating w-100">
                <input
                    type="text"
                    className="form-control"
                    id="floatingInput"
                    placeholder=" "
                />
                <label htmlFor="floatingInput">Поиск предприятия...</label>
            </div>
            <div className="buttons">{buttons}</div>
            <div className="cards">{cards(currentConstructions)}</div>
        </div>
    );
}
