import { resourceImages } from "../../data/resourcesImages.ts";

export default function OverviewResourceLabel({ name, imageKey }: { name: string; imageKey: string }) {
  return (
    <span className="d-inline-flex align-items-center gap-2 text-nowrap">
      <img src={resourceImages[imageKey]} width={24} height={24} alt="" />
      {name}
    </span>
  );
}
