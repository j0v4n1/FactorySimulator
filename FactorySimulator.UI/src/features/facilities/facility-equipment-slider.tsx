import { type Dispatch, type SetStateAction, useId, useState } from "react";
import type { Facility } from "../../types/types.ts";
import { useAppDispatch } from "../../store/hook.ts";
import { saveFacilitySettings } from "../../store/slices/corporation-slice.ts";

type Props = {
  facility: Facility;
  onConfirm?: (count: number) => void;
  draftState?: [number | null, Dispatch<SetStateAction<number | null>>];
};

export default function FacilityEquipmentSlider({
  facility,
  draftState,
}: Props) {
  const id = useId();
  const localDraftState = useState<number | null>(null);
  const [draftCount, setDraftCount] = draftState ?? localDraftState;
  const count = draftCount ?? facility.equipmentCount;
  const { minCount, maxCount } = facility.construction.allowedEquipment;
  const dispatch = useAppDispatch();
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  return (
    <>
      <label htmlFor={id} className="form-label">
        Machines: {count}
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
        disabled={isSaving || count === facility.equipmentCount}
        onClick={async () => {
          setIsSaving(true);
          setSaveError(null);

          try {
            await dispatch(
              saveFacilitySettings({
                id: facility.id,
                equipmentCount: count,
              }),
            ).unwrap();
            setDraftCount((draft) => (draft === count ? null : draft));
          } catch {
            setSaveError("Could not save the machine count.");
          } finally {
            setIsSaving(false);
          }
        }}
      >
        {isSaving ? "Saving…" : "Confirm"}
      </button>
      {saveError && (
        <p className="text-danger mt-2" role="alert">
          {saveError}
        </p>
      )}
    </>
  );
}
