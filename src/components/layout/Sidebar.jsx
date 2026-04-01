export default function Sidebar({ setSection }) {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-teal-400">
        Pharma Inspector
      </h1>

      <button
        onClick={() => setSection("labs")}
        className="w-full p-3 rounded-lg bg-teal-500/10 hover:bg-teal-500/30"
      >
        🧪 Labs
      </button>

      <button
        onClick={() => setSection("checklist")}
        className="w-full p-3 rounded-lg bg-purple-500/10 hover:bg-purple-500/30"
      >
        📋 Checklist
      </button>

      <button
        onClick={() => setSection("faculty")}
        className="w-full p-3 rounded-lg bg-purple-500/10 hover:bg-purple-500/30"
      >
        📋 Faculty
      </button>
    </div>
  );
}