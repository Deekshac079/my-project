import { useState } from "react";
import Layout from "../components/layout/Layout";
import Sidebar from "../components/layout/Sidebar";
import InspectorPanel from "../components/inspector/InspectorPanel";
import LabAccordion from "../components/labs/LabAccordion";

export default function SIFForm() {
  const [data, setData] = useState({});
  const [section, setSection] = useState("labs");

  return (
    <Layout
      sidebar={<Sidebar setSection={setSection} />}
      inspector={<InspectorPanel data={data} />}
    >
      {section === "labs" && (
        <LabAccordion data={data} setData={setData} />
      )}
    </Layout>
  );
}