function SectionError({ message }) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-4">
      <p className="text-sm font-semibold text-red-700">
        Unable to load this section
      </p>

      <p className="mt-1 text-sm text-red-600">{message}</p>
    </div>
  );
}

export default SectionError;
