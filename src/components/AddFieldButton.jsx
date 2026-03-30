export default function AddFieldButton({ onAdd }) {
  return (
    <button
      onClick={onAdd}
      className="bg-blue-500 text-white px-3 py-1 rounded"
    >
      + Add Equipment
    </button>
  );
}