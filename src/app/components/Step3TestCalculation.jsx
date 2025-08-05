import { useState } from "react";

function Step3TestCalculation({
  factors,
  userInputs,
  setUserInputs,
  output,
  setOutput,
  formulaItems,
}) {
  const [error, setError] = useState("");
  const [breakdown, setBreakdown] = useState([]);
  const [inputErrors, setInputErrors] = useState({});
  const [finalExpression, setFinalExpression] = useState("");

  const handleChange = (label, value) => {
    setUserInputs({ ...userInputs, [label]: value });
    setInputErrors({ ...inputErrors, [label]: "" });
  };

  const validateInputs = () => {
    const errors = {};
    factors.forEach((f) => {
      const val = userInputs[f.label];
      if (f.type === "text") {
        if (
          f.options &&
          f.options.length > 0 &&
          !f.options.some((o) => o.label === val)
        ) {
          errors[f.label] = "Please select a valid option.";
        } else if (!val || typeof val !== "string") {
          errors[f.label] = "Text input is required.";
        }
      } else if (f.type === "numeric") {
        const num = parseFloat(val);
        if (isNaN(num) || num < 0) {
          errors[f.label] = "Positive numeric value required.";
        }
      }
    });

    setInputErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const evaluateIfBlock = (block) => {
    const evaluateCondition = (cond) => {
      const input = userInputs[cond.parameter];
      const param = factors.find((f) => f.label === cond.parameter);
      if (!param || input === undefined) return false;

      if (param.type === "text") {
        return cond.operator === "="
          ? input === cond.value
          : input !== cond.value;
      }

      const inputNum = parseFloat(input);
      const condVal = parseFloat(cond.value);
      switch (cond.operator) {
        case "=":
          return inputNum === condVal;
        case "!=":
          return inputNum !== condVal;
        case ">":
          return inputNum > condVal;
        case "<":
          return inputNum < condVal;
        case ">=":
          return inputNum >= condVal;
        case "<=":
          return inputNum <= condVal;
        default:
          return false;
      }
    };

    const result = block.conditions.reduce((acc, cond, index) => {
      const res = evaluateCondition(cond);
      return index === 0
        ? res
        : cond.connector === "AND"
        ? acc && res
        : acc || res;
    }, true);

    const value = result
      ? parseFloat(block.then || 0)
      : parseFloat(block.else || 0);
    return {
      value,
      details: {
        type: "if-block",
        result: value,
        conditions: block.conditions,
        then: block.then,
        else: block.else,
        evaluated: result,
      },
    };
  };

  const getParameterValue = (item) => {
    const param = factors.find((f) => f.label === item.label);
    const userVal = userInputs[item.label];
    const logs = [];

    if (!param || userVal === undefined) return { value: 0, details: [] };

    if (param.type === "text") {
      const mapped =
        item.values && item.values[userVal] !== undefined
          ? parseFloat(item.values[userVal])
          : parseFloat(item.defaultValue || 0);

      logs.push({
        label: param.label,
        selected: userVal,
        mappedValue: mapped,
        type: "text",
      });

      return { value: mapped, details: logs };
    }

    if (param.type === "numeric") {
      const input = parseFloat(userVal);
      if (isNaN(input)) return { value: 0, details: [] };

      if (!item.ranges || item.ranges.length === 0) {
        const base = parseFloat(item.defaultValue || 0);
        const result =
          item.mode === "as-is"
            ? base
            : item.mode === "per-unit"
            ? base * input
            : base * input;

        logs.push({
          label: item.label,
          type: "numeric",
          mode: item.mode,
          input,
          defaultValue: base,
          subtotal: result,
        });

        return { value: result, details: logs };
      }

      if (item.mode === "as-is") {
        let matched = null;
        const key = Object.keys(item.values || {}).find((k) => {
          const [min, max] = k.split("-").map(Number);
          const inRange = input >= min && input <= max;
          if (inRange) matched = { min, max };
          return inRange;
        });

        const val =
          key && item.values?.[key] !== undefined
            ? parseFloat(item.values[key])
            : 0;

        logs.push({
          label: item.label,
          type: "numeric",
          mode: "as-is",
          input,
          matched,
          value: val,
        });

        return { value: val, details: logs };
      }

      if (item.mode === "per-unit") {
        let matched = null;
        const key = Object.keys(item.values || {}).find((k) => {
          const [min, max] = k.split("-").map(Number);
          const inRange = input >= min && input <= max;
          if (inRange) matched = { min, max };
          return inRange;
        });

        const rate =
          key && item.values?.[key] !== undefined
            ? parseFloat(item.values[key])
            : 0;
        const subtotal = rate * input;

        logs.push({
          label: item.label,
          type: "numeric",
          mode: "per-unit",
          input,
          matched,
          subtotal,
          rate,
        });

        return { value: subtotal, details: logs };
      }

      if (item.mode === "graduated") {
        let total = 0;
        const breakdown = [];

        const keys = Object.keys(item.values || {}).sort((a, b) => {
          const [amin] = a.split("-").map(Number);
          const [bmin] = b.split("-").map(Number);
          return amin - bmin;
        });

        for (const key of keys) {
          const [min, max] = key.split("-").map(Number);
          if (input < min) continue;
          const upper = Math.min(input, max);
          const units = min === 0 ? upper - min : upper - min + 1;
          const rate =
            item.values?.[key] !== undefined ? parseFloat(item.values[key]) : 0;
          const subtotal = units * rate;
          total += subtotal;

          breakdown.push({
            range: key,
            units,
            rate,
            subtotal,
          });
        }

        logs.push({
          label: item.label,
          type: "numeric",
          mode: "graduated",
          input,
          slabs: breakdown,
          total,
        });

        return { value: total, details: logs };
      }
    }

    return { value: 0, details: [] };
  };

  const toPostfix = (items) => {
    const output = [];
    const ops = [];

    const precedence = {
      "+": 1,
      "-": 1,
      "*": 2,
      "/": 2,
    };

    for (const item of items) {
      if (
        item.type === "constant" ||
        item.type === "parameter" ||
        item.type === "if-block"
      ) {
        output.push(item);
      } else if (item.type === "operator") {
        while (
          ops.length &&
          ops[ops.length - 1].type === "operator" &&
          precedence[ops[ops.length - 1].value] >= precedence[item.value]
        ) {
          output.push(ops.pop());
        }
        ops.push(item);
      } else if (item.type === "paren-open") {
        ops.push(item);
      } else if (item.type === "paren-close") {
        while (ops.length && ops[ops.length - 1].type !== "paren-open") {
          output.push(ops.pop());
        }
        ops.pop();
      }
    }

    while (ops.length) {
      output.push(ops.pop());
    }

    return output;
  };

  const calculate = () => {
    if (!validateInputs()) return;

    try {
      const stack = [];
      const debug = [];
      const expressionParts = [];

      const postfix = toPostfix(formulaItems);

      for (let item of postfix) {
        if (item.type === "constant") {
          const val = parseFloat(item.value);
          stack.push(val);
          debug.push({ type: "constant", value: val });
          expressionParts.push(val);
        } else if (item.type === "parameter") {
          const { value, details } = getParameterValue(item);
          stack.push(value);
          debug.push(...details);
          expressionParts.push(value);
        } else if (item.type === "if-block") {
          const { value, details } = evaluateIfBlock(item);
          stack.push(value);
          debug.push(details);
          expressionParts.push(value);
        } else if (item.type === "operator") {
          let b = stack.pop();
          let a = stack.pop();
          if (isNaN(a)) a = 0;
          if (isNaN(b)) b = 0;

          const result =
            item.value === "+"
              ? a + b
              : item.value === "-"
              ? a - b
              : item.value === "*"
              ? a * b
              : a / b;

          stack.push(result);

          const bStr = expressionParts.pop();
          const aStr = expressionParts.pop();
          expressionParts.push(`(${aStr} ${item.value} ${bStr})`);
        }
      }

      const final = stack.reduce((acc, v) => acc + v, 0);
      setOutput(final);
      setBreakdown(debug);
      setFinalExpression(expressionParts[0] || final.toString());
      setError("");
    } catch (err) {
      setError("Calculation failed. Check formula.");
    }
  };

  return (
    <div style={{ marginTop: 20 }}>
      <h3>Test Calculation</h3>
      {factors.map((f) => (
        <div
          key={f.label}
          style={{ marginBottom: 10, display: "flex", gap: 10 }}>
          <label style={{ width: 200 }}>{f.label}:</label>
          {f.type === "text" && f.options?.length > 0 ? (
            <select
              value={userInputs[f.label] ?? ""}
              onChange={(e) => handleChange(f.label, e.target.value)}>
              <option value="">Select option</option>
              {f.options.map((o, i) => (
                <option key={i} value={o.label}>
                  {o.label}
                </option>
              ))}
            </select>
          ) : (
            <input
              type={f.type === "numeric" ? "number" : "text"}
              value={userInputs[f.label] ?? ""}
              onChange={(e) =>
                handleChange(
                  f.label,
                  f.type === "numeric" ? e.target.valueAsNumber : e.target.value
                )
              }
            />
          )}
          {inputErrors[f.label] && (
            <div style={{ color: "red", fontSize: "0.9em" }}>
              {inputErrors[f.label]}
            </div>
          )}
        </div>
      ))}

      <button onClick={calculate}>Calculate</button>
      {error && <div style={{ color: "red", marginTop: 10 }}>{error}</div>}

      {output !== null && (
        <div style={{ marginTop: 20 }}>
          <h4>💰 Total Fee: ${output.toFixed(2)}</h4>
          {finalExpression && <h4>🧮 Calculation: {finalExpression}</h4>}
          <h4>📋 Breakdown:</h4>
          <ul>
            {breakdown.map((item, idx) => (
              <li key={idx}>
                {item.type === "text" && (
                  <div>
                    📝 {item.label} = "{item.selected}" → {item.mappedValue}
                  </div>
                )}
                {item.type === "numeric" && item.mode === "as-is" && (
                  <div>
                    📏 {item.label} = {item.input}
                    {item.matched &&
                      ` (Range: ${item.matched.min}-${item.matched.max})`}
                    → {item.value}
                  </div>
                )}
                {item.type === "numeric" && item.mode === "per-unit" && (
                  <div>
                    🔄 {item.label} = {item.input}
                    {item.matched &&
                      ` (Range: ${item.matched.min}-${item.matched.max})`}
                    <br />
                    Total: {item.input} × {item.rate} = {item.subtotal}
                  </div>
                )}
                {item.type === "numeric" && item.mode === "graduated" && (
                  <div>
                    📊 {item.label} = {item.input}, Total: {item.total}
                    <ul>
                      {item.slabs?.map((s, i) => (
                        <li key={i}>
                          {s.range} → {s.units} × {s.rate} = {s.subtotal}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {item.type === "if-block" && (
                  <div>
                    ❓ IF Block →{" "}
                    {item.evaluated
                      ? `THEN (${item.then})`
                      : `ELSE (${item.else})`}{" "}
                    = {item.result}
                  </div>
                )}
                {item.type === "constant" && (
                  <div>🔢 Constant = {item.value}</div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default Step3TestCalculation;
