import React, { useContext, useEffect, useMemo, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { ProductContext } from "../context/ProductProvider";
import { SuggestionContext } from "../context/SuggestionProvider";
import bottomLogo from "../assets/images/Logos/logo1.jpeg";

function GrossaryListPage() {
  const {
    loadProducts,
    productList,
    setEdit,
    setProduct,
    deleteProductsByMatch,
  } = useContext(ProductContext);
  const { addSuggestion } = useContext(SuggestionContext);

  const navigator = useNavigate();
  const [footerOffset, setFooterOffset] = useState(76);

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    const footer = document.getElementById("app-footer");

    if (!footer) {
      setFooterOffset(76);
      return;
    }

    const updateOffset = () => {
      setFooterOffset(footer.offsetHeight + 12);
    };

    updateOffset();

    let observer;
    if (window.ResizeObserver) {
      observer = new ResizeObserver(updateOffset);
      observer.observe(footer);
    }

    window.addEventListener("resize", updateOffset);

    return () => {
      window.removeEventListener("resize", updateOffset);
      if (observer) observer.disconnect();
    };
  }, []);

  const editHandler = (product) => {
    setProduct(product);
    setEdit(true);
    navigator("/product/");
  };

  const boughtHandler = async (product) => {
    await addSuggestion(product);
    await deleteProductsByMatch(product);
  };

  const mergedProducts = useMemo(() => {
    const map = {};

    productList.forEach((item) => {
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
  }, [productList]);

  return (
    <div className="container py-3">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="fw-bold text-success m-0">My Grocery List</h4>
        <span className="badge bg-success-subtle text-success fw-semibold px-3 py-2 shadow-sm">
          {mergedProducts.length} Items
        </span>
      </div>

      <div className="row g-3">
        {mergedProducts.map((prod) => (
          <div className="col-12 col-md-6 col-lg-4" key={prod._id}>
            <div className="card border-0 shadow-sm rounded-4 h-100 overflow-hidden">
              {prod.productImage && (
                <div className="ratio ratio-16x9">
                  <img
                    src={prod.productImage}
                    alt={prod.productName}
                    className="img-fluid object-fit-cover"
                  />
                </div>
              )}

              <div className="card-body d-flex justify-content-between">
                <div>
                  <h5 className="fw-bold mb-1">{prod.productName}</h5>

                  <span className="badge bg-warning-subtle text-dark fw-semibold">
                    {prod.productCategory}
                  </span>
                </div>

                <div className="d-flex flex-column align-items-end">
                  <div className="mb-2">
                    <span className="fw-bold fs-5 text-success">
                      {prod.productQuantity}
                    </span>
                    <span className="text-muted ms-1">
                      {prod.productUnit ? prod.productUnit : "Null"}
                    </span>
                  </div>

                  <div className="d-flex gap-2">
                    <button
                      onClick={() => boughtHandler(prod)}
                      className="btn btn-success btn-sm rounded-pill px-3"
                    >
                      Bought
                    </button>

                    <button
                      onClick={() => editHandler(prod)}
                      className="btn btn-warning btn-sm rounded-pill px-3"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => deleteProductsByMatch(prod)}
                      className="btn btn-danger btn-sm rounded-pill px-3"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <NavLink
        to="/product"
        className="position-fixed end-0"
        style={{ bottom: `${footerOffset}px`, marginRight: "1rem", zIndex: 1050 }}
      >
        <button
          aria-label="Add Product"
          className="btn rounded-circle position-relative border-0 d-flex align-items-center justify-content-center"
          style={{
            width: "68px",
            height: "68px",
            background: "radial-gradient(circle at 30% 30%, #fffdf3 0%, #ffeaa0 52%, #ffd24d 100%)",
            boxShadow:
              "0 10px 22px rgba(255, 193, 7, 0.42), 0 0 0 3px rgba(255, 213, 79, 0.35), inset 0 2px 8px rgba(255, 255, 255, 0.85), inset 0 -5px 10px rgba(204, 145, 0, 0.28)",
            overflow: "hidden",
          }}
        >
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              top: "10px",
              left: "12px",
              width: "24px",
              height: "6px",
              borderRadius: "999px",
              background: "rgba(255, 248, 214, 0.95)",
              transform: "rotate(-28deg)",
              filter: "blur(0.3px)",
            }}
          />
          <img
            src={bottomLogo}
            alt="Grocery Logo"
            style={{
              width: "36px",
              height: "36px",
              objectFit: "contain",
              borderRadius: "8px",
              mixBlendMode: "multiply",
              zIndex: 1,
            }}
          />
        </button>
      </NavLink>
    </div>
  );
}

export default GrossaryListPage;

