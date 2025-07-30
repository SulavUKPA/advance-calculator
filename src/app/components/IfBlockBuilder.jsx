// components/IfBlockBuilder.jsx
function IfBlockBuilder({
  ifConditions,
  setIfConditions,
  logicConnectors,
  setLogicConnectors,
  ifThenValue,
  setIfThenValue,
  ifElseValue,
  setIfElseValue,
  factors,
  onAdd,
  onCancel,
}) {
  const handleConditionChange = (index, field, value) => {
    const updated = [...ifConditions];
    updated[index][field] = value;
    setIfConditions(updated);
  };

  const getOperatorsForType = (paramType) => {
    return paramType === "variation"
      ? ["=", "!="]
      : ["=", "!=", ">", "<", ">=", "<="];
  };

  return (
    <div style={{ border: "1px solid #aaa", padding: 10, marginBottom: 10 }}>
      <h4>Build IF Block</h4>

      {ifConditions.map((condition, index) => {
        const paramType = factors.find(
          (f) => f.label === condition.parameter
        )?.type;
        const options =
          factors.find((f) => f.label === condition.parameter)?.options || [];

        return (
          <div
            key={index}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 6,
            }}>
            {index > 0 && (
              <select
                value={logicConnectors[index - 1] || "AND"}
                onChange={(e) => {
                  const updated = [...logicConnectors];
                  updated[index - 1] = e.target.value;
                  setLogicConnectors(updated);
                }}>
                <option value="AND">AND</option>
                <option value="OR">OR</option>
              </select>
            )}

            {/* Parameter */}
            <select
              value={condition.parameter}
              onChange={(e) =>
                handleConditionChange(index, "parameter", e.target.value)
              }>
              <option value="">Select Parameter</option>
              {factors.map((f) => (
                <option key={f.label} value={f.label}>
                  {f.label}
                </option>
              ))}
            </select>

            {/* Operator */}
            <select
              value={condition.operator}
              onChange={(e) =>
                handleConditionChange(index, "operator", e.target.value)
              }>
              <option value="">Select</option>
              {getOperatorsForType(paramType).map((op) => (
                <option key={op} value={op}>
                  {op}
                </option>
              ))}
            </select>

            {/* Value */}
            {paramType === "variation" ? (
              <select
                value={condition.value}
                onChange={(e) =>
                  handleConditionChange(index, "value", e.target.value)
                }>
                <option value="">Select Value</option>
                {options.map((opt, i) => (
                  <option key={i} value={opt.label}>
                    {opt.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="number"
                value={condition.value}
                onChange={(e) =>
                  handleConditionChange(index, "value", e.target.value)
                }
              />
            )}
          </div>
        );
      })}

      <button
        style={{ marginBottom: 10 }}
        onClick={() => {
          setIfConditions([
            ...ifConditions,
            { parameter: "", operator: "", value: "" },
          ]);
          setLogicConnectors([...logicConnectors, "AND"]); // Default new connector to AND
        }}>
        + Add Condition
      </button>

      <div>
        <label>Then: </label>
        <input
          type="number"
          value={ifThenValue}
          onChange={(e) => setIfThenValue(e.target.value)}
        />
        <label style={{ marginLeft: 10 }}>Else: </label>
        <input
          type="number"
          value={ifElseValue}
          onChange={(e) => setIfElseValue(e.target.value)}
        />
      </div>

      <div style={{ marginTop: 10 }}>
        <button
          onClick={() => {
            const parsedThen = parseFloat(ifThenValue);
            const parsedElse = parseFloat(ifElseValue);

            if (isNaN(parsedThen) || isNaN(parsedElse)) {
              alert("Then/Else values must be numeric.");
              return;
            }

            onAdd({
              type: "if-block",
              conditions: ifConditions.map((c, i) => ({
                ...c,
                connector: i > 0 ? logicConnectors[i - 1] : null,
              })),
              then: parsedThen,
              else: parsedElse,
            });
          }}>
          Add to Formula
        </button>

        <button style={{ marginLeft: 10 }} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}

export default IfBlockBuilder;
