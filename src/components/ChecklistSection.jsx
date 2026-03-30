import { checklistData } from "../utils/labsData";

export default function ChecklistSection({ data, setData }) {
  return (
    <div>
      {checklistData.map((q, i) => (
        <div key={i} className="mb-4">
          <label>{q}</label>

          <div>
            <input
              type="radio"
              onChange={() =>
                setData({ ...data, [q]: "YES" })
              }
            /> YES

            <input
              type="radio"
              onChange={() =>
                setData({ ...data, [q]: "NO" })
              }
            /> NO
          </div>
        </div>
      ))}
    </div>
  );
}