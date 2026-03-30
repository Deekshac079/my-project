import { getDeficiencies } from "../../utils/validation";

export default function InspectorPanel({ data }) {
  const issues = getDeficiencies(data);

  return (
    <div>
      <h2 className="text-lg font-bold mb-4 text-red-400">
        Inspector Panel
      </h2>

      <div className="mb-4">
        Total Issues:{" "}
        <span className="text-red-500 font-bold">
          {issues.length}
        </span>
      </div>

      <div className="space-y-2">
        {issues.map((i, idx) => (
          <div
            key={idx}
            className="bg-red-500/10 border border-red-500/20 p-2 rounded"
          >
            <p className="text-xs">{i.lab}</p>
            <p className="text-sm font-semibold">{i.equipment}</p>
            <p className="text-xs">
              {i.available} / {i.required}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}