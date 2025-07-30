// components/Step3TestCalculation.jsx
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

  const handleChange = (label, value) => {
    setUserInputs({ ...userInputs, [label]: value });
  };

  const evaluateIfBlock = (block) => {
    const evaluateCondition = (cond) => {
      const input = userInputs[cond.parameter];
      const param = factors.find((f) => f.label === cond.parameter);
      if (!param || input === undefined) return false;

      if (param.type === "variation") {
        console.log("Evaluating variation condition", cond, input);
        switch (cond.operator) {
          case "=":
            return input === cond.value;
          case "!=":
            return input !== cond.value;
          default:
            return false;
        }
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

    return block.conditions.reduce((acc, cond, index) => {
      const result = evaluateCondition(cond);
      if (index === 0) return result;
      const prevConnector = cond.connector;
      return prevConnector === "AND" ? acc && result : acc || result;
    }, true)
      ? parseFloat(block.then || 0)
      : parseFloat(block.else || 0);
  };

  const getParameterValue = (item) => {
    const param = factors.find((f) => f.label === item.label);
    const userVal = userInputs[item.label];
    const logs = [];

    if (!param || userVal === undefined) return { value: 0, details: [] };

    if (param.type === "variation") {
      const opt = param.options.find((o) => o.label === userVal);
      logs.push({
        label: param.label,
        type: "variation",
        selected: userVal,
        mappedValue: opt ? parseFloat(opt.value || 0) : 0,
      });
      return { value: opt ? parseFloat(opt.value || 0) : 0, details: logs };
    }

    if (param.type === "range") {
      const input = parseFloat(userVal);
      if (isNaN(input)) return { value: 0, details: [] };

      if (item.mode === "as-is") {
        const matched = param.options.find(
          (o) => input >= parseFloat(o.min) && input <= parseFloat(o.max)
        );
        logs.push({
          label: param.label,
          type: "range",
          mode: "as-is",
          input,
          matched,
        });
        return {
          value: matched ? parseFloat(matched.value || 0) : 0,
          details: logs,
        };
      }

      if (item.mode === "per-unit") {
        const matched = param.options.find(
          (o) => input >= parseFloat(o.min) && input <= parseFloat(o.max)
        );
        const perUnit = matched ? parseFloat(matched.value || 0) : 0;
        const total = input * perUnit;
        logs.push({
          label: param.label,
          type: "range",
          mode: "per-unit",
          input,
          matched,
          perUnit,
          subtotal: total,
        });
        return { value: total, details: logs };
      }

      if (item.mode === "graduated") {
        let total = 0;
        const breakdown = [];

        const sortedSlabs = [...param.options]
          .map((slab) => ({
            min: parseFloat(slab.min),
            max: parseFloat(slab.max),
            value: parseFloat(slab.value || 0),
          }))
          .sort((a, b) => a.min - b.min);

        for (const slab of sortedSlabs) {
          const { min, max, value } = slab;

          if (input < min) {
            // Skip if input doesn't reach this slab
            continue;
          }

          const slabUpperBound = Math.min(input, max);

          // Adjust units calculation: if slab starts from 0, do not add +1
          let units;
          if (min === 0) {
            units = slabUpperBound - min;
          } else {
            units = slabUpperBound - min + 1;
          }

          units = Math.max(units, 0); // no negatives

          const subtotal = units * value;
          total += subtotal;

          breakdown.push({
            range: `${min}–${max}`,
            units,
            rate: value,
            subtotal,
          });
        }

        logs.push({
          label: param.label,
          type: "range",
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

  const calculate = () => {
    try {
      const stack = [];
      const debug = [];

      for (let item of formulaItems) {
        if (item.type === "constant") {
          const numVal = parseFloat(item.value);
          stack.push(numVal);
          debug.push({ type: "constant", value: numVal });
        } else if (item.type === "parameter") {
          const { value, details } = getParameterValue(item);
          stack.push(value);
          debug.push(...details);
        } else if (item.type === "if-block") {
          const val = evaluateIfBlock(item);
          stack.push(val);
          debug.push({
            type: "if-block",
            result: val,
            conditions: item.conditions,
          });
        } else if (item.type === "operator") {
          let b = stack.pop();
          let a = stack.pop();
          if (isNaN(a)) a = 0;
          if (isNaN(b)) b = 0;

          let result = 0;
          switch (item.value) {
            case "+":
              result = a + b;
              break;
            case "-":
              result = a - b;
              break;
            case "*":
              result = a * b;
              break;
            case "/":
              result = a / b;
              break;
            default:
              break;
          }
          stack.push(result);
        }
      }

      const finalResult = stack.reduce((acc, cur) => acc + cur, 0);
      if (isNaN(finalResult)) throw new Error("Invalid result.");

      setOutput(finalResult);
      setBreakdown(debug);
      setError("");
    } catch (err) {
      console.error("Error in calculation:", err);
      setError("Calculation failed. Please check your formula.");
      setOutput(null);
    }
  };

  return (
    <div style={{ marginTop: 20 }}>
      <h3>Test Calculation</h3>
      {factors.map((f) => (
        <div key={f.label} style={{ marginBottom: 10 }}>
          <label>{f.label}:</label>
          {f.type === "variation" ? (
            <select
              value={userInputs[f.label] || ""}
              onChange={(e) => handleChange(f.label, e.target.value)}>
              <option value="">Select</option>
              {f.options.map((opt, i) => (
                <option key={i} value={opt.label}>
                  {opt.label}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="number"
              value={userInputs[f.label] || ""}
              onChange={(e) => handleChange(f.label, e.target.value)}
            />
          )}
        </div>
      ))}

      <button onClick={calculate}>Calculate</button>

      {error && <div style={{ color: "red", marginTop: 10 }}>{error}</div>}

      {output !== null && (
        <div style={{ marginTop: 20 }}>
          <h4>💰 Total Fee: ${output.toFixed(2)}</h4>
          <h4 style={{ marginTop: 20 }}>📋 Breakdown:</h4>
          <ul>
            {breakdown.map((item, idx) => (
              <li key={idx} style={{ marginBottom: 10 }}>
                {item.type === "constant" && (
                  <div>🔢 Constant: {item.value}</div>
                )}
                {item.type === "variation" && (
                  <div>
                    🎯 <strong>{item.label}</strong> (variation) → "
                    {item.selected}" = {item.mappedValue}
                  </div>
                )}
                {item.type === "range" && item.mode === "as-is" && (
                  <div>
                    📏 <strong>{item.label}</strong> (range - as-is): input{" "}
                    {item.input} → matched {item.matched?.min}-
                    {item.matched?.max} = {item.matched?.value}
                  </div>
                )}
                {item.type === "range" && item.mode === "per-unit" && (
                  <div>
                    🔄 <strong>{item.label}</strong> (per-unit): {item.input} ×{" "}
                    {item.perUnit} = {item.subtotal}
                  </div>
                )}
                {item.type === "range" && item.mode === "graduated" && (
                  <div>
                    📊 <strong>{item.label}</strong> (graduated): total ={" "}
                    {item.total}
                    <ul style={{ marginLeft: 20 }}>
                      {item.slabs.map((slab, i) => (
                        <li key={i}>
                          {slab.range}: {slab.units} units × {slab.rate} ={" "}
                          {slab.subtotal}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {item.type === "if-block" && (
                  <div>
                    ❓ IF block result: {item.result}
                    <br />
                    <small>Conditions evaluated.</small>
                  </div>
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
