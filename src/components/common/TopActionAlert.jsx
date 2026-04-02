import React from "react";

function TopActionAlert({ title, message, actions = [], onClose }) {
  return (
    <>
      <div
        role="presentation"
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.35)",
          zIndex: 1999,
        }}
      />
      <div
        role="alert"
        aria-live="assertive"
        style={{
          position: "fixed",
          top: "12px",
          left: "50%",
          transform: "translateX(-50%)",
          width: "min(780px, calc(100vw - 24px))",
          zIndex: 2000,
        }}
      >
        <div className="alert alert-warning shadow-sm rounded-4 mb-0">
          <div className="d-flex align-items-start justify-content-between gap-3">
            <div>
              {title && <div className="fw-bold mb-1">{title}</div>}
              {message && <div className="small text-dark">{message}</div>}
              {actions.length > 0 && (
                <div className="d-flex flex-wrap gap-2 mt-3">
                  {actions.map((action) => (
                    <button
                      key={action.key}
                      type="button"
                      className={action.className || "btn btn-sm btn-outline-dark"}
                      onClick={action.onClick}
                      disabled={action.disabled}
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              className="btn-close"
              aria-label="Close"
              onClick={onClose}
            />
          </div>
        </div>
      </div>
    </>
  );
}

export default TopActionAlert;

