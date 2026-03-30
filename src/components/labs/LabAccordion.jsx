import { Accordion, AccordionTab } from "primereact/accordion";
import { labsData } from "../../utils/labsData";
import LabTable from "./LabTable";

export default function LabAccordion({ data, setData }) {
  return (
    <Accordion multiple>
      {labsData.map((lab) => (
        <AccordionTab header={lab.name} key={lab.id}>
          <LabTable lab={lab} data={data} setData={setData} />
        </AccordionTab>
      ))}
    </Accordion>
  );
}