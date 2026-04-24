import React, { useContext, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ProductContext } from "../context/ProductProvider";
import { SuggestionContext } from "../context/SuggestionProvider";

function SuggestionPage() {
  const navigate = useNavigate();
  const { deleteProductsByMatch } = useContext(ProductContext);
  const { loadSuggestions, suggestionList, deleteSuggestionByMatch } =
    useContext(SuggestionContext);

  useEffect(() => {
    loadSuggestions();
  }, []);

  const mergedProducts = useMemo(() => {
    const map = {};

    suggestionList.forEach((item) => {
      const key =
        String(item.productName || "").trim().toLowerCase() +
        "_" +
        String(item.productUnit || "").trim().toLowerCase() +
        "_" +
        String(item.productCategory || "").trim().toLowerCase();

      if (map[key]) {
        map[key].productQuantity =
          Number(map[key].productQuantity) + Number(item.productQuantity);
      } else {
        map[key] = { ...item };
      }
    });

    return Object.values(map);
  }, [suggestionList]);

  const goToCreateProduct = (item) => {
    navigate("/product", {
      state: {
        fromSuggestion: true,
        suggestion: {
          _id: item?._id,
          productCategory: item?.productCategory || "",
          productName: item?.productName || "",
          productQuantity: Number(item?.productQuantity || 0),
          productUnit: item?.productUnit || "",
          productImage: item?.productImage || "",
        },
      },
    });
  };

  const deleteEverywhere = async (item) => {
    const ok = await deleteProductsByMatch(item);
    if (ok) deleteSuggestionByMatch(item);
  };

  return (
    <div className="container py-3">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="fw-bold text-primary m-0">Suggestions</h4>
        <span className="badge bg-primary-subtle text-primary fw-semibold px-3 py-2 shadow-sm">
          {mergedProducts.length} Items
        </span>
      </div>

      <div className="row g-3">
        {mergedProducts.map((item) => (
          <div className="col-12 col-md-6 col-lg-4" key={item._id}>
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body d-flex justify-content-between">
                <div>
                  <h5 className="fw-bold mb-1">{item.productName}</h5>
                  <span className="badge bg-info-subtle text-dark fw-semibold">
                    {item.productCategory}
                  </span>
                </div>

                <div className="d-flex flex-column align-items-end">
                  <div className="mb-2">
                    <span className="fw-bold fs-5 text-success">0</span>
                    <span className="text-muted ms-1">Null</span>
                  </div>

                  <div className="d-flex gap-2">
                    <button
                      onClick={() => goToCreateProduct(item)}
                      className="btn btn-success btn-sm rounded-pill px-3"
                    >
                      Add
                    </button>

                    <button
                      onClick={() => deleteEverywhere(item)}
                      className="btn btn-danger btn-sm rounded-pill px-3"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {mergedProducts.length === 0 && (
        <div className="text-center mt-5 text-muted">No Suggestions Available</div>
      )}
    </div>
  );
}

export default SuggestionPage;
