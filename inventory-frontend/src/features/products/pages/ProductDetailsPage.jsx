import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getProduct } from "../productService";
import ProductDetails from "../components/ProductDetails";

export default function ProductDetailsPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getProduct(id)
      .then(setProduct)
      .catch((err) => {
        setError(err.response?.data?.message || "Unable to load product.");
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="rounded-2xl bg-white p-8 text-slate-500">
        Loading product details...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        {error || "Product not found."}
        <Link to="/dashboard/products" className="ml-2 font-semibold underline">
          Back to products
        </Link>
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
        {product.name}
      </p>
      <ProductDetails product={product} />
    </div>
  );
}
