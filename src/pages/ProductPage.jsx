import React, { useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ProductContext } from "../context/ProductProvider";
import { SuggestionContext } from "../context/SuggestionProvider";
import TopActionAlert from "../components/common/TopActionAlert";

/* 🔥 LOGO */
import logo from "../assets/images/Logos/logo1.jpeg";

/* 🔥 Vegetable Images */
import potato from "../assets/images/vegitables/potato.png";
import onion from "../assets/images/vegitables/onion.png";
import tomato from "../assets/images/vegitables/tomato.png";
import brinjal from "../assets/images/vegitables/BRINJAL.webp";
import bhindi from "../assets/images/vegitables/Bhindi.webp";
import cabbage from "../assets/images/vegitables/cabbage.png";
import capsicum from "../assets/images/vegitables/capsicum.jpeg";
import carrot from "../assets/images/vegitables/Carrot.jpg";
import cauliflower from "../assets/images/vegitables/cauliflower.png";
import peas from "../assets/images/vegitables/Peas.webp";

/* 🔥 Ice Cream Images */
import chikooKulfi from "../assets/images/iceCream/ChikooKulfis.jpg";
import coneIceCream from "../assets/images/iceCream/coanIcecream.jpg";
import cupIceCream from "../assets/images/iceCream/cupIcecream.jpg";
import megaPack from "../assets/images/iceCream/MilkyMistIceCreamsMegaPacks.jpg";
import pepsiIce from "../assets/images/iceCream/summerPepsi.jpg";

/* 🔥 Dairy Images */
import milk from "../assets/images/milkProduct/milk.jpg";
import chaas from "../assets/images/milkProduct/ChaasButtermilk.jpg";
import chocolateMilk from "../assets/images/milkProduct/Chocolate Milk.jpg";
import greekYogurt from "../assets/images/milkProduct/GreekYogurtProbiotic.jpg";
import lassi from "../assets/images/milkProduct/lassi.jpg";
import proteinDrink from "../assets/images/milkProduct/BestProteinSummerMornings.jpg";

/* 🔥 Fruit Images */
import apple from "../assets/images/fruits/Apple.jpg";
import banana from "../assets/images/fruits/Bannana.jpg";
import grapes from "../assets/images/fruits/Grapes.jpg";
import kiwi from "../assets/images/fruits/Kiwi.jpg";
import mango from "../assets/images/fruits/Mango.jpg";
import orange from "../assets/images/fruits/Orange.jpg";
import papaya from "../assets/images/fruits/Papaya.jpg";
import pineapple from "../assets/images/fruits/Pineapple.jpg";
import strawberry from "../assets/images/fruits/Strawberry.jpg";
import watermelon from "../assets/images/fruits/Watermelon.jpg";

/* 🔥 DATA */
const DATA = {
  Vegetable: {
    Potato: potato,
    Onion: onion,
    Tomato: tomato,
    Brinjal: brinjal,
    Bhindi: bhindi,
    Cabbage: cabbage,
    Capsicum: capsicum,
    Carrot: carrot,
    Cauliflower: cauliflower,
    Peas: peas,
  },
  "Ice Cream": {
    "Chikoo Kulfi": chikooKulfi,
    "Cone Ice Cream": coneIceCream,
    "Cup Ice Cream": cupIceCream,
    "Ice Cream Mega Pack": megaPack,
    "Pepsi Ice": pepsiIce,
  },
  "Dairy Product": {
    Milk: milk,
    Chaas: chaas,
    "Chocolate Milk": chocolateMilk,
    "Greek Yogurt": greekYogurt,
    Lassi: lassi,
    "Protein Drink": proteinDrink,
  },
  Fruit: {
    Apple: apple,
    Banana: banana,
    Grapes: grapes,
    Kiwi: kiwi,
    Mango: mango,
    Orange: orange,
    Papaya: papaya,
    Pineapple: pineapple,
    Strawberry: strawberry,
    Watermelon: watermelon,
  },
};

function ProductPage() {
  const location = useLocation();
  const { error, addProduct, isEditable, editProduct, updateProduct } =
    useContext(ProductContext);
  const { addSuggestion, deleteSuggestionByMatch } = useContext(SuggestionContext);
  const sharedCardHeight = "clamp(320px, 58vh, 500px)";

  const [formData, setData] = useState({
    productCategory: "",
    productName: "",
    productQuantity: "",
    productUnit: "",
    productImage: "",
  });

  const [preview, setPreview] = useState("");
  const [duplicatePrompt, setDuplicatePrompt] = useState(null);
  const [isResolvingDuplicate, setIsResolvingDuplicate] = useState(false);

  const suggestionPrefill = location?.state?.fromSuggestion
    ? location?.state?.suggestion
    : null;

  useEffect(() => {
    if (isEditable && editProduct) {
      setData(editProduct);
      setPreview(editProduct.productImage);
      return;
    }

    if (suggestionPrefill) {
      const fallbackImage =
        DATA[suggestionPrefill.productCategory]?.[suggestionPrefill.productName] ||
        "";
      const img = suggestionPrefill.productImage || fallbackImage || "";

      setData({
        productCategory: suggestionPrefill.productCategory || "",
        productName: suggestionPrefill.productName || "",
        productQuantity: String(suggestionPrefill.productQuantity ?? ""),
        productUnit: suggestionPrefill.productUnit || "",
        productImage: img,
      });
      setPreview(img);
      return;
    }

    reset();
  }, [isEditable, editProduct, suggestionPrefill]);

  const reset = () => {
    setData({
      productCategory: "",
      productName: "",
      productQuantity: "",
      productUnit: "",
      productImage: "",
    });
    setPreview("");
  };

  const changeHandler = (e) => {
    const { name, value } = e.target;

    if (name === "productCategory") {
      setData({
        ...formData,
        productCategory: value,
        productName: "",
        productImage: "",
      });
      setPreview("");
      return;
    }

    if (name === "productName") {
      const img = DATA[formData.productCategory]?.[value] || "";
      setPreview(img);
      setData({ ...formData, productName: value, productImage: img });
      return;
    }

    setData({ ...formData, [name]: value });
  };

  const submitHander = async (e) => {
    e.preventDefault();
    if (!formData.productUnit) return alert("Select unit");
    if (duplicatePrompt) return;

    let success = false;
    if (isEditable) {
      success = await updateProduct({ _id: editProduct._id, ...formData });
    } else {
      const res = await addProduct(formData, { duplicateDecision: "prompt" });
      if (res?.duplicate) {
        setDuplicatePrompt({ existing: res.existing, payload: formData });
        return;
      }
      success = Boolean(res?.success);
      if (success) {
        if (suggestionPrefill) {
          await deleteSuggestionByMatch(suggestionPrefill);
        } else {
          await addSuggestion({ ...formData, productQuantity: 0 });
        }
      }
    }

    if (success) reset();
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
        if (suggestionPrefill) {
          await deleteSuggestionByMatch(suggestionPrefill);
        } else {
          await addSuggestion({ ...duplicatePrompt.payload, productQuantity: 0 });
        }
        setDuplicatePrompt(null);
        reset();
      }
    } finally {
      setIsResolvingDuplicate(false);
    }
  };

  return (
    <div className="container py-4">
      {duplicatePrompt && (
        <TopActionAlert
          title="Duplicate product found"
          message={`“${duplicatePrompt.existing?.productName}” already exists. What do you want to do?`}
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
      <div className="row align-items-stretch g-3">
        {/* IMAGE BLOCK */}
        <div className="col-md-6 text-center d-flex">
          <div
            className="border rounded-4 p-4 shadow-sm d-flex flex-column align-items-center justify-content-center bg-light w-100 h-100"
            style={{ minHeight: sharedCardHeight }}
          >
            <img
              src={preview || logo}
              alt="preview"
              className="img-fluid mb-2"
              style={{
                maxHeight: "260px",
                objectFit: "contain",
                opacity: preview ? 1 : 0.75,
              }}
            />

            {!preview && (
              <p className="text-muted small mb-0">
                Select category & product to preview
              </p>
            )}
          </div>
        </div>

        {/* FORM */}
        <div className="col-md-6 d-flex">
          <form
            onSubmit={submitHander}
            className="card border-0 shadow-sm p-4 rounded-4 w-100 h-100 d-flex flex-column justify-content-center"
            style={{
              minHeight: sharedCardHeight,
              border: "1px solid #f1dc8b",
            }}
          >
            <h3 className="fw-bold mb-3 text-center">
              {isEditable ? "Update Product" : "Create Product"}
            </h3>

            {error && <div className="alert alert-danger">{error}</div>}

            {/* CATEGORY */}
            <select
              name="productCategory"
              value={formData.productCategory}
              onChange={changeHandler}
              className="form-control mb-3"
              disabled={Boolean(duplicatePrompt)}
            >
              <option value="">Select category</option>
              {Object.keys(DATA).map((cat) => (
                <option key={cat}>{cat}</option>
              ))}
            </select>

            {/* PRODUCT */}
            <select
              name="productName"
              value={formData.productName}
              onChange={changeHandler}
              className="form-control mb-3"
              disabled={!formData.productCategory || Boolean(duplicatePrompt)}
            >
              <option value="">Select product</option>
              {formData.productCategory &&
                Object.keys(DATA[formData.productCategory] || {}).map((p) => (
                  <option key={p}>{p}</option>
                ))}
            </select>

            {/* QUANTITY */}
            <div className="input-group mb-3">
              <input
                type="number"
                name="productQuantity"
                value={formData.productQuantity}
                onChange={changeHandler}
                placeholder="Enter quantity"
                className="form-control"
                disabled={Boolean(duplicatePrompt)}
              />
              <span className="input-group-text">
                {formData.productUnit ? formData.productUnit : "Null"}
              </span>
            </div>

            {/* UNIT BUTTONS */}
            {/* <div className="btn-group w-100 mb-3">
              {["kg", "liter", "pcs", "dozen"].map((u) => (
                <button
                  type="button"
                  key={u}
                  className={`btn ${
                    formData.productUnit === u
                      ? "btn-warning"
                      : "btn-outline-warning"
                  }`}
                  onClick={() => setData({ ...formData, productUnit: u })}
                >
                  {u}
                </button>
              ))}
            </div> */}
            <div className="d-flex flex-wrap gap-2 mb-3">
              {["kg", "liter", "pcs", "dozen"].map((u) => (
                <button
                  type="button"
                  key={u}
                  className={`btn rounded-pill px-4 ${
                    formData.productUnit === u
                      ? "btn-success text-white fw-semibold shadow-sm"
                      : "btn-outline-primary"
                  }`}
                  onClick={() => setData({ ...formData, productUnit: u })}
                  disabled={Boolean(duplicatePrompt)}
                >
                  {u}
                </button>
              ))}
            </div>

            <button
              className="btn btn-warning w-100 fw-bold"
              disabled={Boolean(duplicatePrompt)}
            >
              {isEditable ? "Update Product" : "Add Product"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ProductPage;

