import axios from "axios";
import React, { createContext, useState } from "react";
import { pushActivity } from "../utils/activity.js";

export const SuggestionContext = createContext();

function SuggestionProvider({ children }) {
  const [suggestionList, setSuggestionList] = useState([]);
  const [error, setError] = useState("");

  const getAuthHeader = () => ({
    Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
  });

  const loadSuggestions = async () => {
    try {
      const res = await axios.get("http://localhost:3000/api/suggestions", {
        headers: getAuthHeader(),
      });
      const list = res.data.list || [];
      setSuggestionList(list);
      return list;
    } catch (error) {
      setSuggestionList([]);
      setError(error.message);
      return [];
    }
  };

  const addSuggestion = async (payload) => {
    try {
      const res = await axios.post(
        "http://localhost:3000/api/suggestions",
        payload,
        {
          headers: getAuthHeader(),
        },
      );

      if (res.data.success) {
        await loadSuggestions();
        pushActivity(`Added suggestion: ${payload.productName}`);
        return true;
      }
      return false;
    } catch (error) {
      setError(error.message);
      return false;
    }
  };

  const deleteSuggestion = async (payload) => {
    const targetId = payload?._id;
    if (!targetId) return false;
    try {
      const res = await axios.delete(
        `http://localhost:3000/api/suggestions/${targetId}`,
        {
          headers: getAuthHeader(),
        },
      );
      if (res.data.success) {
        await loadSuggestions();
        pushActivity(`Deleted suggestion: ${payload.productName}`);
        return true;
      }
      return false;
    } catch (error) {
      setError(error.message);
      return false;
    }
  };

  const deleteSuggestionByMatch = async (payload) => {
    if (!payload?.productName) return false;
    try {
      const res = await axios.delete("http://localhost:3000/api/suggestions/match", {
        headers: getAuthHeader(),
        data: {
          productName: payload.productName,
          productUnit: payload.productUnit,
          productCategory: payload.productCategory,
        },
      });
      if (res.data.success) {
        await loadSuggestions();
        pushActivity(`Deleted suggestion(s): ${payload.productName}`);
        return true;
      }
      return false;
    } catch (error) {
      setError(error.message);
      return false;
    }
  };

  return (
    <SuggestionContext.Provider
      value={{
        error,
        suggestionList,
        loadSuggestions,
        addSuggestion,
        deleteSuggestion,
        deleteSuggestionByMatch,
      }}
    >
      {children}
    </SuggestionContext.Provider>
  );
}

export default SuggestionProvider;
