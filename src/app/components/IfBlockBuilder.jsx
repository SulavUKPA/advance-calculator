// components/IfBlockBuilder.jsx
import { useState } from "react";

function IfBlockBuilder({ factors, onAdd, onCancel }) {
  const [conditions, setConditions] = useState([
    { parameter: "", operator: "=", value: "", connector: "AND" },
  ]);
  const [thenValue, setThenValue] = useState("");
  const [elseValue, setElseValue] = useState("");

  const handleConditionChange = (index, field, value) => {
    const updated = [...conditions];
    updated[index][field] = value;
    setConditions(updated);
  };

  const addCondition = () => {
    setConditions([
      ...conditions,
      { parameter: "", operator: "=", value: "", connector: "AND" },
    ]);
  };

  const handleSubmit = () => {
    const validConditions = conditions.filter(
      (c) => c.parameter && c.value !== ""
    );
    if (validConditions.length === 0) return;
    const payload = {
      type: "if-block",
      conditions: validConditions,
      then: parseFloat(thenValue || 0),
      else: parseFloat(elseValue || 0),
    };
    onAdd(payload);
    setConditions([
      { parameter: "", operator: "=", value: "", connector: "AND" },
    ]);
    setThenValue("");
    setElseValue("");
    if (onCancel) onCancel();
  };

  return (
    <div style={{ border: "1px solid #ccc", padding: 10, marginTop: 10 }}>
      <h4>Conditional (IF) Block</h4>

      {conditions.map((cond, i) => {
        const selectedParam = factors.find((f) => f.label === cond.parameter);
        const isText = selectedParam?.type === "text";

        return (
          <div key={i} style={{ marginBottom: 10 }}>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              {i > 0 && (
                <select
                  value={cond.connector}
                  onChange={(e) =>
                    handleConditionChange(i, "connector", e.target.value)
                  }>
                  <option value="AND">AND</option>
                  <option value="OR">OR</option>
                </select>
              )}

              <select
                value={cond.parameter}
                onChange={(e) =>
                  handleConditionChange(i, "parameter", e.target.value)
                }>
                <option value="">Select Parameter</option>
                {factors.map((f, j) => (
                  <option key={j} value={f.label}>
                    {f.label} ({f.type})
                  </option>
                ))}
              </select>

              <select
                value={cond.operator}
                onChange={(e) =>
                  handleConditionChange(i, "operator", e.target.value)
                }>
                <option value="=">=</option>
                <option value="!=">!=</option>
                {!isText && (
                  <>
                    <option value=">">&gt;</option>
                    <option value=">=">&ge;</option>
                    <option value="<">&lt;</option>
                    <option value="<=">&le;</option>
                  </>
                )}
              </select>

              <input
                type={isText ? "text" : "number"}
                placeholder={isText ? "Enter value" : "Enter number"}
                value={cond.value}
                onChange={(e) =>
                  handleConditionChange(i, "value", e.target.value)
                }
              />
            </div>
          </div>
        );
      })}

      <button onClick={addCondition} style={{ marginBottom: 10 }}>
        + Add Condition
      </button>

      <div style={{ marginTop: 10 }}>
        <label>
          Then (if true):{" "}
          <input
            type="number"
            value={thenValue}
            onChange={(e) => setThenValue(e.target.value)}
          />
        </label>
      </div>

      <div style={{ marginTop: 10 }}>
        <label>
          Else (if false):{" "}
          <input
            type="number"
            value={elseValue}
            onChange={(e) => setElseValue(e.target.value)}
          />
        </label>
      </div>

      <div style={{ marginTop: 10 }}>
        <button onClick={handleSubmit}>Add IF Block to Formula</button>
        {onCancel && (
          <button onClick={onCancel} style={{ marginLeft: 10 }}>
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}

export default IfBlockBuilder;
