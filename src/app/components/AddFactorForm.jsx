// components/AddFactorForm.jsx
import { useState } from "react";

function AddFactorForm({ factors, onAdd, setShowAddFactor }) {
  const [inputType, setInputType] = useState("");
  const [selectedParameter, setSelectedParameter] = useState("");
  const [mode, setMode] = useState("as-is");
  const [optionValues, setOptionValues] = useState({});
  const [defaultValue, setDefaultValue] = useState("");
  const [constantValue, setConstantValue] = useState("");

  const resetForm = () => {
    setInputType("");
    setSelectedParameter("");
    setMode("as-is");
    setOptionValues({});
    setDefaultValue("");
    setConstantValue("");
  };

  const handleAdd = () => {
    if (inputType === "constant") {
      const val = parseFloat(constantValue);
      if (!isNaN(val)) {
        const payload = { type: "constant", value: val };
        onAdd(payload);
      }
    } else if (inputType === "text" || inputType === "numeric") {
      const param = factors.find((f) => f.label === selectedParameter);
      if (!param) return;

      const payload = {
        type: "parameter",
        label: selectedParameter,
        mode: mode || "as-is",
        values: {},
      };

      if (param.options.length > 0) {
        param.options.forEach((opt) => {
          const key =
            param.type === "text" ? opt.label : `${opt.min}-${opt.max}`;
          payload.values[key] = parseFloat(optionValues[key] || 0);
        });
      } else {
        payload.defaultValue = parseFloat(defaultValue ?? 0);
      }

      console.log("Final payload to add:", payload);
      onAdd(payload);
    }

    resetForm();
  };

  const renderOptionsValueInput = () => {
    const param = factors.find((f) => f.label === selectedParameter);
    if (!param || param.options.length === 0) return null;
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 5,
        }}>
        {param.options.map((opt, i) => {
          const key =
            param.type === "text" ? opt.label : `${opt.min}-${opt.max}`;
          return (
            <div key={i} style={{ display: "flex", gap: 10 }}>
              {param.type === "numeric" ? (
                <span>
                  {opt.min} - {opt.max}
                </span>
              ) : (
                <span>{opt.label}</span>
              )}
              <input
                type="number"
                placeholder="Value"
                value={optionValues[key] || ""}
                onChange={(e) =>
                  setOptionValues({
                    ...optionValues,
                    [key]: e.target.value,
                  })
                }
              />
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div style={{ border: "1px solid #ccc", padding: 10 }}>
      <h4>Add to Pricing Formula</h4>

      <select value={inputType} onChange={(e) => setInputType(e.target.value)}>
        <option value="">Select Type</option>
        <option value="constant">Constant</option>
        <option value="text">Text Parameter</option>
        <option value="numeric">Numeric Parameter</option>
      </select>

      {inputType === "constant" && (
        <div style={{ marginTop: 10 }}>
          <input
            type="number"
            placeholder="Enter constant value"
            value={constantValue}
            onChange={(e) => setConstantValue(e.target.value)}
          />
        </div>
      )}

      {(inputType === "text" || inputType === "numeric") && (
        <>
          <div style={{ marginTop: 10 }}>
            <select
              value={selectedParameter}
              onChange={(e) => setSelectedParameter(e.target.value)}>
              <option value="">Select from Added Input Parameter</option>
              {factors
                .filter((f) =>
                  inputType === "text"
                    ? f.type === "text"
                    : f.type === "numeric"
                )
                .map((f) => (
                  <option key={f.label} value={f.label}>
                    {f.label}
                  </option>
                ))}
            </select>
          </div>

          {selectedParameter && (
            <>
              <div style={{ marginTop: 10 }}>
                <label>Mode: </label>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                  disabled={inputType === "text"}>
                  <option value="as-is">As-is</option>
                  {inputType === "numeric" && (
                    <>
                      <option value="per-unit">Per Unit</option>
                      <option value="graduated">Graduated</option>
                    </>
                  )}
                </select>
              </div>

              {renderOptionsValueInput()}

              {factors.find((f) => f.label === selectedParameter)?.options
                .length === 0 && (
                <div style={{ marginTop: 10 }}>
                  <input
                    type="number"
                    placeholder="Default value"
                    value={defaultValue}
                    onChange={(e) => setDefaultValue(e.target.value)}
                  />
                </div>
              )}
            </>
          )}
        </>
      )}
      <div style={{ marginTop: 10 }}>
        <button onClick={handleAdd}>Add to Pricing Formula</button>
        <button
          style={{ marginLeft: 8 }}
          onClick={() => {
            setShowAddFactor(false);
          }}>
          Cancel
        </button>
      </div>
    </div>
  );
}

export default AddFactorForm;
