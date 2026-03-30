import { labsData } from "./labsData";

export function getDeficiencies(data) {
  let issues = [];

  labsData.forEach((lab) => {
    lab.equipments.forEach((eq) => {
      const val = data?.[lab.id]?.[eq.id] || 0;

      if (val < eq.min) {
        issues.push({
          lab: lab.name,
          equipment: eq.name,
          required: eq.min,
          available: val,
        });
      }
    });
  });

  return issues;
}