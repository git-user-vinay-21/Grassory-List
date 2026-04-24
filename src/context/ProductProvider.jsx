import axios from "axios";
import React, { useState } from "react";
import { createContext } from "react";
import { useNavigate } from "react-router-dom";
import { pushActivity } from "../utils/activity.js";

export const ProductContext = createContext();

function ProductProvider({ children }) {
  const navigator = useNavigate();
  const [productList, setList] = useState([]);
  const [error, setError] = useState("");
  const [isEditable, setEdit] = useState(false);
  const [editProduct, setProduct] = useState(null);

  const getAuthHeader = () => ({
    Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
  });

  const normalize = (value) => String(value || "").trim().toLowerCase();

  const loadProducts = async () => {
    try {
      const res = await axios.get("http://localhost:3000/api/products", {
        headers: getAuthHeader(),
      });
      setList(res.data.list || []);
    } catch (err) {
      setError(err.message);
    }
  };

  const addProduct = async (payload, options = {}) => {
    try {
      const { duplicateDecision = "merge", existingProduct = null } = options;
      const sourceList =
        productList.length > 0
          ? productList
          : (
              await axios.get("http://localhost:3000/api/products", {
                headers: getAuthHeader(),
              })
            ).data.list || [];

      const existing =
        existingProduct ||
        sourceList.find(
        (item) =>
          normalize(item.productName) === normalize(payload.productName) &&
          normalize(item.productUnit) === normalize(payload.productUnit) &&
          normalize(item.productCategory) === normalize(payload.productCategory),
        );

      if (existing) {
        if (duplicateDecision === "prompt") {
          return {
            success: false,
            duplicate: true,
            existing,
            message: "Product already exists in the grocery list",
          };
        }

        const existingQuantity = Number(existing.productQuantity || 0);
        const payloadQuantity = Number(payload.productQuantity || 0);

        const nextQuantity =
          duplicateDecision === "replace"
            ? payloadQuantity
            : existingQuantity + payloadQuantity;

        const res = await axios.put(
          `http://localhost:3000/api/products/${existing._id}`,
          {
            ...existing,
            ...payload,
            _id: existing._id,
            productQuantity: nextQuantity,
          },
          {
            headers: getAuthHeader(),
          },
        );

        if (res.data.success) {
          await loadProducts();
          pushActivity(
            `${duplicateDecision === "replace" ? "Replaced" : "Updated"} product: ${payload.productName}`,
          );
          navigator("/");
          return { success: true };
        }
        return { success: false };
      }

      const res = await axios.post("http://localhost:3000/api/products", payload, {
        headers: getAuthHeader(),
      });

      if (res.data.success) {
        await loadProducts();
        pushActivity(`Added product: ${payload.productName}`);
        navigator("/");
        return { success: true };
      }

      return { success: false };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  const updateProduct = async (payload) => {
    try {
      const res = await axios.put(
        `http://localhost:3000/api/products/${payload._id}`,
        payload,
        {
          headers: getAuthHeader(),
        },
      );

      if (res.data.success) {
        await loadProducts();
        pushActivity(`Updated product: ${payload.productName}`);
        navigator("/");
        setEdit(false);
        setProduct(null);
        return true;
      }

      return false;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const deleteProduct = async (payload) => {
    try {
      const res = await axios.delete(
        `http://localhost:3000/api/products/${payload._id}`,
        {
          headers: getAuthHeader(),
        },
      );

      if (res.data.success) {
        await loadProducts();
        pushActivity(`Deleted product: ${payload.productName}`);
        navigator("/");
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteProductsByMatch = async (payload) => {
    try {
      const sourceList =
        productList.length > 0
          ? productList
          : (
              await axios.get("http://localhost:3000/api/products", {
                headers: getAuthHeader(),
              })
            ).data.list || [];

      const matchingProducts = sourceList.filter(
        (item) =>
          normalize(item.productName) === normalize(payload.productName) &&
          normalize(item.productUnit) === normalize(payload.productUnit) &&
          normalize(item.productCategory) === normalize(payload.productCategory),
      );

      if (!matchingProducts.length) return true;

      await Promise.all(
        matchingProducts.map((item) =>
          axios.delete(`http://localhost:3000/api/products/${item._id}`, {
            headers: getAuthHeader(),
          }),
        ),
      );

      await loadProducts();
      pushActivity(`Deleted ${matchingProducts.length} product(s)`);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  return (
    <ProductContext.Provider
      value={{
        error,
        addProduct,
        productList,
        loadProducts,
        isEditable,
        setEdit,
        editProduct,
        setProduct,
        updateProduct,
        deleteProduct,
        deleteProductsByMatch,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
}

export default ProductProvider;
