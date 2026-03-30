export default function Review() {
  const data = JSON.parse(localStorage.getItem("sif"));

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold">Review</h1>

      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
}