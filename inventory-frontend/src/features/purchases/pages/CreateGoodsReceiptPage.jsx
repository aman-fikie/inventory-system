import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import { ArrowLeft } from "lucide-react";

import { createGoodsReceipt } from "../purchaseSlice";
import GoodsReceiptForm from "../components/GoodsReceiptForm";

export default function CreateGoodsReceiptPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { saving } = useSelector((state) => state.purchases);

  const submit = async (payload) => {
    try {
      const result = await dispatch(createGoodsReceipt(payload)).unwrap();

      const id = result.id || result.data?.id;

      if (!id) {
        throw new Error("The API did not return the created GRN ID.");
      }

      navigate(`/dashboard/goods-receipts/${id}`);
    } catch (error) {
      window.alert(
        typeof error === "string"
          ? error
          : error.message ||
              "Could not create GRN. Verify that the backend supports draft receipts.",
      );
    }
  };

  return (
    <div className="space-y-6">
      <Link
        to="/dashboard/goods-receipts"
        className="inline-flex items-center gap-2 text-sm text-slate-500"
      >
        <ArrowLeft size={16} />
        Goods receipts
      </Link>

      <div>
        <p className="text-sm font-semibold text-quantum">
          INVENTORY RECEIVING
        </p>

        <h1 className="mt-1 text-2xl font-bold">Create goods received note</h1>

        <p className="mt-1 text-sm text-slate-500">
          Create a draft receipt from an approved purchase order. Stock is not
          updated until posting.
        </p>
      </div>

      <GoodsReceiptForm onSubmit={submit} submitting={saving} />
    </div>
  );
}
