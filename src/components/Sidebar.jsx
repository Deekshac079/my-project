export default function Sidebar({ setSection }) {
  return (
    <div className="w-64 bg-gray-900 text-white p-4">
      <h2 className="text-lg font-bold mb-4">Sections</h2>

      <div onClick={() => setSection("checklist")}>Checklist</div>
      <div onClick={() => setSection("labs")}>Labs</div>
      <div onClick={() => setSection("review")}>Review</div>
    </div>
  );
}