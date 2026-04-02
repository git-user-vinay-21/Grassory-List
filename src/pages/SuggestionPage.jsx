import React, { useContext, useEffect, useMemo, useState } from "react";
import { ProductContext } from "../context/ProductProvider";
import { SuggestionContext } from "../context/SuggestionProvider";
import TopActionAlert from "../components/common/TopActionAlert";

function SuggestionPage() {
  const { addProduct, deleteProductsByMatch } = useContext(ProductContext);
  const { loadSuggestions, suggestionList, deleteSuggestionByMatch } =
    useContext(SuggestionContext);

  const [duplicatePrompt, setDuplicatePrompt] = useState(null);
  const [isResolvingDuplicate, setIsResolvingDuplicate] = useState(false);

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

  const addToGrocery = (item) => {
    const qty = Number(item?.productQuantity || 0);
    if (!qty) return alert("Quantity is 0");

    addProduct({
      productCategory: item.productCategory,
      productName: item.productName,
      productQuantity: qty,
      productUnit: item.productUnit,
    }, { duplicateDecision: "prompt" }).then((res) => {
      if (res?.duplicate) {
        setDuplicatePrompt({
          existing: res.existing,
          payload: {
            productCategory: item.productCategory,
            productName: item.productName,
            productQuantity: qty,
            productUnit: item.productUnit,
          },
        });
        return;
      }
    });
  };

  const deleteEverywhere = async (item) => {
    const ok = await deleteProductsByMatch(item);
    if (ok) deleteSuggestionByMatch(item);
  };

  const resolveDuplicate = async (decision) => {
    if (!duplicatePrompt) return;
    if (decision === "cancel") {
      setDuplicatePrompt(null);
      return;
    }

    setIsResolvingDuplicate(true);
    try {
      const res = await addProduct(duplicatePrompt.payload, {
        duplicateDecision: decision,
        existingProduct: duplicatePrompt.existing,
      });

      if (res?.success) {
        setDuplicatePrompt(null);
      }
    } finally {
      setIsResolvingDuplicate(false);
    }
  };

  return (
    <div className="container py-3">
      {duplicatePrompt && (
        <TopActionAlert
          title="Duplicate product found"
          message={`“${duplicatePrompt.existing?.productName}” already exists in your grocery list. What do you want to do?`}
          onClose={() => {
            if (!isResolvingDuplicate) setDuplicatePrompt(null);
          }}
          actions={[
            {
              key: "merge",
              label: "Add to existing (Recommended)",
              className: "btn btn-sm btn-success",
              onClick: () => resolveDuplicate("merge"),
              disabled: isResolvingDuplicate,
            },
            {
              key: "replace",
              label: "Replace quantity",
              className: "btn btn-sm btn-warning",
              onClick: () => resolveDuplicate("replace"),
              disabled: isResolvingDuplicate,
            },
            {
              key: "cancel",
              label: "Cancel",
              className: "btn btn-sm btn-outline-dark",
              onClick: () => resolveDuplicate("cancel"),
              disabled: isResolvingDuplicate,
            },
          ]}
        />
      )}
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
                      onClick={() => addToGrocery(item)}
                      className="btn btn-success btn-sm rounded-pill px-3"
                      disabled={Boolean(duplicatePrompt)}
                    >
                      Add
                    </button>

                    <button
                      onClick={() => deleteEverywhere(item)}
                      className="btn btn-danger btn-sm rounded-pill px-3"
                      disabled={Boolean(duplicatePrompt)}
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
