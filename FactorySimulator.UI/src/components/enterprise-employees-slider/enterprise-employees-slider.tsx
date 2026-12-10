import { useId, useState } from "react";
import type { Enterprise } from "../../store/types.ts";
import { useAppDispatch } from "../../store/hook.ts";
import { saveEnterpriseSettings } from "../../store/slices/corporation-slice.ts";

type Props = {
  enterprise: Enterprise;
  onConfirm?: (count: number) => void;
};

export default function EnterpriseEmployeesSlider({ enterprise }: Props) {
  const id = useId();
  const [draftCount, setDraftCount] = useState<number | null>(null);
  const count = draftCount ?? enterprise.employees;
  const { minEmployees, maxEmployees } = enterprise.construction;

  const dispatch = useAppDispatch();
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  return (
    <>
      <label htmlFor={id} className="form-label">
        Количество сотрудников: {count}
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
        disabled={isSaving || count === enterprise.employees}
        onClick={async () => {
          setIsSaving(true);
          setSaveError(null);

          try {
            await dispatch(
              saveEnterpriseSettings({ id: enterprise.id, employees: count }),
            ).unwrap();
            setDraftCount((draft) => (draft === count ? null : draft));
          } catch {
            setSaveError("Не удалось сохранить количество сотрудников.");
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
