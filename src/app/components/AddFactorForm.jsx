import { useState } from "react";

function AddFactorForm({ factors, onAdd }) {
  const [formulaInputType, setFormulaInputType] = useState("");
  const [selectedParameter, setSelectedParameter] = useState("");
  const [constantValue, setConstantValue] = useState("");
  const [rangeMode, setRangeMode] = useState("as-is");

  const handleAdd = () => {
    if (formulaInputType === "parameter" && selectedParameter) {
      const selectedFactor = factors.find((f) => f.label === selectedParameter);
      onAdd({
        type: "parameter",
        label: selectedParameter,
        mode: selectedFactor?.type === "range" ? rangeMode : undefined,
      });
    } else if (formulaInputType === "constant" && constantValue !== "") {
      onAdd({
        type: "constant",
        value: parseFloat(constantValue),
      });
    }
    setSelectedParameter("");
    setConstantValue("");
    setFormulaInputType("");
  };

  return (
    <div
      style={{
        border: "1px solid #ccc",
        padding: 10,
        marginBottom: 15,
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}>
      <select
        value={formulaInputType}
        onChange={(e) => setFormulaInputType(e.target.value)}>
        <option value="">Select Type</option>
        <option value="parameter">Parameter</option>
        <option value="constant">Constant</option>
      </select>

      {formulaInputType === "parameter" && (
        <>
          <select
            value={selectedParameter}
            onChange={(e) => setSelectedParameter(e.target.value)}>
            <option value="">Select Parameter</option>
            {factors.map((f) => (
              <option key={f.label} value={f.label}>
                {f.label}
              </option>
            ))}
          </select>
          {factors.find((f) => f.label === selectedParameter)?.type ===
            "range" && (
            <select
              value={rangeMode}
              onChange={(e) => setRangeMode(e.target.value)}>
              <option value="as-is">As-Is</option>
              <option value="per-unit">Per Unit</option>
              <option value="graduated">Graduated</option>
            </select>
          )}
        </>
      )}

      {formulaInputType === "constant" && (
        <input
          type="number"
          value={constantValue}
          onChange={(e) => setConstantValue(e.target.value)}
          placeholder="Enter constant value"
        />
      )}

      <button onClick={handleAdd}>Add to Formula</button>
    </div>
  );
}

export default AddFactorForm;
