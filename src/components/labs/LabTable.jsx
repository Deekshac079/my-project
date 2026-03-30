import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { InputNumber } from "primereact/inputnumber";

export default function LabTable({ lab, data, setData }) {
  const rows = lab.equipments.map((eq) => {
    const value = data?.[lab.id]?.[eq.id] || 0;
    const deficient = value < eq.min;

    return { ...eq, value, deficient };
  });

  return (
    <DataTable value={rows} stripedRows responsiveLayout="scroll">
      <Column field="name" header="Equipment" />
      <Column field="min" header="Required" />

      <Column
        header="Available"
        body={(row) => (
          <InputNumber
            value={row.value}
            onValueChange={(e) =>
              setData({
                ...data,
                [lab.id]: {
                  ...data[lab.id],
                  [row.id]: e.value,
                },
              })
            }
          />
        )}
      />

      <Column
        header="Status"
        body={(row) => (
          <span
            className={`font-semibold ${
              row.deficient ? "text-red-400" : "text-green-400"
            }`}
          >
            {row.deficient ? "Deficient" : "OK"}
          </span>
        )}
      />
    </DataTable>
  );
}