import { type Dispatch, type SetStateAction, useId, useState } from "react";
import type { Enterprise } from "../../store/types.ts";
import { useAppDispatch } from "../../store/hook.ts";
import { saveEnterpriseSettings } from "../../store/slices/corporation-slice.ts";

type Props = {
  enterprise: Enterprise;
  onConfirm?: (count: number) => void;
  draftState?: [number | null, Dispatch<SetStateAction<number | null>>];
};

export default function EnterpriseEquipmentSlider({
  enterprise,
  draftState,
}: Props) {
  const id = useId();
  const localDraftState = useState<number | null>(null);
  const [draftCount, setDraftCount] = draftState ?? localDraftState;
  const count = draftCount ?? enterprise.equipmentCount;
  const { minCount, maxCount } = enterprise.construction.allowedEquipment;
  const dispatch = useAppDispatch();
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  return (
    <>
      <label htmlFor={id} className="form-label">
        Количество оборудования: {count}
      </label>
      <input
        id={id}
        type="range"
        className="form-range"
        min={minCount}
        max={maxCount}
        value={count}
        onChange={(e) => setDraftCount(e.currentTarget.valueAsNumber)}
      />
      <button
        type="button"
        className="btn btn-primary mt-3"
        disabled={isSaving || count === enterprise.equipmentCount}
        onClick={async () => {
          setIsSaving(true);
          setSaveError(null);

          try {
            await dispatch(
              saveEnterpriseSettings({
                id: enterprise.id,
                equipmentCount: count,
              }),
            ).unwrap();
            setDraftCount((draft) => (draft === count ? null : draft));
          } catch {
            setSaveError("Не удалось сохранить количество оборудования.");
          } finally {
            setIsSaving(false);
          }
        }}
      >
        {isSaving ? "Сохранение…" : "Подтвердить"}
      </button>
      {saveError && (
        <p className="text-danger mt-2" role="alert">
          {saveError}
        </p>
      )}
    </>
  );
}
