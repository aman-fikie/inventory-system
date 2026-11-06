import { useEffect, useState } from "react";
import { ImagePlus, X } from "lucide-react";

const MAX_SIZE = 2 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function ProductImagePicker({ onChange }) {
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleChange = (event) => {
    const file = event.target.files?.[0];
    setError("");

    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Only JPG, PNG, and WebP images are accepted.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_SIZE) {
      setError("The image must not exceed 2 MB.");
      event.target.value = "";
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return url;
    });

    onChange?.(file);
  };

  const remove = (event) => {
    event.currentTarget;
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return "";
    });
    onChange?.(null);
  };

  return (
    <div>
      {preview ? (
        <div className="relative flex h-52 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
          <img
            src={preview}
            alt="Product preview"
            className="h-full w-full object-contain"
          />
          <button
            type="button"
            onClick={remove}
            className="absolute right-3 top-3 rounded-full bg-white p-2 text-red-600 shadow"
            aria-label="Remove image"
          >
            <X size={18} />
          </button>
        </div>
      ) : (
        <label className="flex h-52 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 transition hover:border-quantum hover:bg-blue-50">
          <ImagePlus size={30} className="mb-3 text-quantum" />
          <span className="text-sm font-semibold text-slate-700">
            Choose product image
          </span>
          <span className="mt-1 text-xs text-slate-500">
            JPG, PNG or WebP · Maximum 2 MB
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleChange}
            className="hidden"
          />
        </label>
      )}

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
