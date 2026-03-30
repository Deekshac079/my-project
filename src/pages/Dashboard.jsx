import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="h-screen flex items-center justify-center">
      <div className="bg-white/5 backdrop-blur-xl p-10 rounded-xl shadow-xl">
        <h1 className="text-3xl font-bold mb-6 text-teal-400">
          Pharma Inspection System
        </h1>

        <button
          onClick={() => navigate("/form")}
          className="bg-teal-500 px-6 py-2 rounded-lg hover:bg-teal-400"
        >
          Start Inspection
        </button>
      </div>
    </div>
  );
}