import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ProductForm from "../components/ProductForm";
import { getProduct, updateProduct } from "../productService";
import { getCategories } from "../../categories/categoryService";
import { getBrands } from "../../brands/brandService";
import { getUnits } from "../../units/unitService";

export default function ProductEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [options, setOptions] = useState({
    categories: [],
    brands: [],
    units: [],
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [productData, categories, brands, units] = await Promise.all([
          getProduct(id),
          getCategories(),
          getBrands(),
          getUnits(),
        ]);

        setProduct(productData);
        setOptions({ categories, brands, units });
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load product.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await updateProduct(id, payload);
      navigate(`/dashboard/products/${id}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl bg-white p-8 text-slate-500">
        Loading product...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        {error || "Product not found."}
        <div className="mt-3">
          <Link to="/dashboard/products" className="font-semibold underline">
            Back to products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-500">
        <Link to="/dashboard/products" className="hover:text-quantum">
          Products
        </Link>
        {" / "}
        <Link to={`/dashboard/products/${id}`} className="hover:text-quantum">
          {product.name}
        </Link>
        {" / "}Edit
      </p>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">Edit product</h1>
        <p className="mt-1 text-sm text-slate-500">
          Update the product information.
        </p>
      </div>

      <ProductForm
        initialData={product}
        categories={options.categories}
        brands={options.brands}
        units={options.units}
        onSubmit={handleSubmit}
        submitting={submitting}
      />
    </div>
  );
}
