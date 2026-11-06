import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ProductForm from "../components/ProductForm";
import { createProduct } from "../productService";
import { getCategories } from "../../categories/categoryService";
import { getBrands } from "../../brands/brandService";
import { getUnits } from "../../units/unitService";

export default function ProductCreatePage() {
  const navigate = useNavigate();
  const [options, setOptions] = useState({
    categories: [],
    brands: [],
    units: [],
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getCategories(), getBrands(), getUnits()])
      .then(([categories, brands, units]) => {
        setOptions({ categories, brands, units });
      })
      .catch((err) => {
        setError(err.response?.data?.message || "Unable to load form options.");
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      const response = await createProduct(payload);
      navigate(`/dashboard/products/${response.data.data.id}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl bg-white p-8 text-slate-500">
        Loading product form...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-500">
        <Link to="/dashboard/products" className="hover:text-quantum">
          Products
        </Link>
        {" / "}Create product
      </p>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">Create product</h1>
        <p className="mt-1 text-sm text-slate-500">
          Add a product to your inventory catalog.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <ProductForm
        categories={options.categories}
        brands={options.brands}
        units={options.units}
        onSubmit={handleSubmit}
        submitting={submitting}
      />
    </div>
  );
}
