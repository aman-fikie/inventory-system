import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";

import { fetchGoodsReceipts } from "../purchaseSlice";
import GoodsReceiptTable from "../components/GoodsReceiptTable";

export default function GoodsReceiptsPage() {
  const dispatch = useDispatch();

  const { goodsReceipts, loading, error } = useSelector(
    (state) => state.purchases,
  );

  useEffect(() => {
    dispatch(fetchGoodsReceipts());
  }, [dispatch]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-quantum">
            INVENTORY RECEIVING
          </p>

          <h1 className="mt-1 text-2xl font-bold">Goods received notes</h1>

          <p className="mt-1 text-sm text-slate-500">
            Track deliveries against approved purchase orders.
          </p>
        </div>

        <Link
          to="/dashboard/goods-receipts/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-quantum px-4 py-3 text-sm font-semibold text-white"
        >
          <Plus size={17} />
          Create GRN
        </Link>
      </div>

      {error && (
        <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
          {String(error)}
        </p>
      )}

      {loading ? (
        <div className="rounded-2xl bg-white p-10 text-center">
          Loading goods receipts…
        </div>
      ) : (
        <GoodsReceiptTable receipts={goodsReceipts} />
      )}
    </div>
  );
}
