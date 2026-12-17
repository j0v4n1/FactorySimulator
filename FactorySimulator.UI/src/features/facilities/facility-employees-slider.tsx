import { useId, useState } from "react";
import type { Facility } from "../../types/types.ts";
import { useAppDispatch } from "../../store/hook.ts";
import { saveFacilitySettings } from "../../store/slices/corporation-slice.ts";

type Props = {
  facility: Facility;
  onConfirm?: (count: number) => void;
};

export default function FacilityEmployeesSlider({ facility }: Props) {
  const id = useId();
  const [draftCount, setDraftCount] = useState<number | null>(null);
  const count = draftCount ?? facility.employees;
  const { minEmployees, maxEmployees } = facility.construction;

  const dispatch = useAppDispatch();
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  return (
    <>
      <label htmlFor={id} className="form-label">
        Employees: {count}
      </label>
      <input
        id={id}
        type="range"
        className="form-range"
        min={minEmployees}
        max={maxEmployees}
        value={count}
        onChange={(e) => setDraftCount(e.currentTarget.valueAsNumber)}
      />
      <button
        type="button"
        className="btn btn-primary mt-3"
        disabled={isSaving || count === facility.employees}
        onClick={async () => {
          setIsSaving(true);
          setSaveError(null);

          try {
            await dispatch(
              saveFacilitySettings({ id: facility.id, employees: count }),
            ).unwrap();
            setDraftCount((draft) => (draft === count ? null : draft));
          } catch {
            setSaveError("Could not save the employee count.");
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
