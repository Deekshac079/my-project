export default function EquipmentRow({ lab, eq, data, setData }) {
  const value = data?.[lab]?.[eq.name] || 0;
  const isDeficient = value < eq.min;

  return (
    <div
      className={`flex justify-between p-2 ${
        isDeficient ? "bg-red-100" : "bg-green-50"
      }`}
    >
      <span>{eq.name}</span>

      <input
        type="number"
        value={value}
        onChange={(e) =>
          setData({
            ...data,
            [lab]: {
              ...data[lab],
              [eq.name]: Number(e.target.value)
            }
          })
        }
        className="border px-2"
      />

      <span>Min: {eq.min}</span>

      <span>{isDeficient ? "❌" : "✅"}</span>
    </div>
  );
}