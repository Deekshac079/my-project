export default function ProgressBar({ data }) {
  const percent = Math.min(Object.keys(data).length * 5, 100);

  return (
    <div className="mb-4">
      <div className="flex justify-between">
        <span>Progress</span>
        <span>{percent}%</span>
      </div>

      <div className="bg-gray-200 h-2 rounded">
        <div
          className="bg-green-500 h-2 rounded"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}