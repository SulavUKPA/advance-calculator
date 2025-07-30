// components/Step2PricingLogic.jsx
import { useState } from "react";
import AddFactorForm from "./AddFactorForm";
import IfBlockBuilder from "./IfBlockBuilder";

function Step2PricingLogic({ factors, formulaItems, setFormulaItems }) {
  const [showAddFormulaInput, setShowAddFormulaInput] = useState(false);
  const [ifMode, setIfMode] = useState(false);
  const [ifConditions, setIfConditions] = useState([
    { parameter: "", operator: "", value: "" },
  ]);
  const [logicConnectors, setLogicConnectors] = useState([]);
  const [ifThenValue, setIfThenValue] = useState("");
  const [ifElseValue, setIfElseValue] = useState("");
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  const pushFormulaItem = (item) => {
    const currentFormula = Array.isArray(formulaItems) ? formulaItems : [];
    setUndoStack([...undoStack, currentFormula]);
    setRedoStack([]);
    setFormulaItems([...currentFormula, item]);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setRedoStack([formulaItems, ...redoStack]);
    setFormulaItems(prev);
    setUndoStack((prevStack) => prevStack.slice(0, -1));
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const [next, ...rest] = redoStack;
    setUndoStack([...undoStack, formulaItems]);
    setFormulaItems(next);
    setRedoStack(rest);
  };

  const handleAddIfBlock = () => {
    const conditions = ifConditions.map((c, i) => ({
      ...c,
      connector: i > 0 ? logicConnectors[i - 1] : null,
    }));

    const hasMissingConnector = conditions.some(
      (c, i) => i > 0 && (!c.connector || c.connector.trim() === "")
    );

    if (hasMissingConnector) {
      alert("Please select a logical connector (AND/OR) for all conditions.");
      return;
    }

    pushFormulaItem({
      type: "if-block",
      conditions,
      then: ifThenValue,
      else: ifElseValue,
    });
    setIfMode(false);
    setIfConditions([{ parameter: "", operator: "", value: "" }]);
    setLogicConnectors([]);
    setIfThenValue("");
    setIfElseValue("");
  };

  const basicOperators = ["+", "-", "*", "/"];

  return (
    <div style={{ marginBottom: 20 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 10,
        }}>
        <button onClick={() => setShowAddFormulaInput(!showAddFormulaInput)}>
          {showAddFormulaInput ? "Cancel" : "+ Add Pricing Factor"}
        </button>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={handleUndo}>Undo</button>
          <button onClick={handleRedo}>Redo</button>
        </div>
      </div>

      {showAddFormulaInput && (
        <AddFactorForm
          factors={factors}
          onAdd={(item) => {
            pushFormulaItem(item);
            setShowAddFormulaInput(false);
          }}
        />
      )}

      <div
        style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
        {basicOperators.map((op) => (
          <button
            key={op}
            onClick={() => pushFormulaItem({ type: "operator", value: op })}>
            {op}
          </button>
        ))}
        <button
          onClick={() => pushFormulaItem({ type: "paren-open", value: "(" })}>
          (
        </button>
        <button
          onClick={() => pushFormulaItem({ type: "paren-close", value: ")" })}>
          )
        </button>
        <button onClick={() => setIfMode(true)}>Add IF Block</button>
      </div>

      {ifMode && (
        <IfBlockBuilder
          ifConditions={ifConditions}
          setIfConditions={setIfConditions}
          logicConnectors={logicConnectors}
          setLogicConnectors={setLogicConnectors}
          ifThenValue={ifThenValue}
          setIfThenValue={setIfThenValue}
          ifElseValue={ifElseValue}
          setIfElseValue={setIfElseValue}
          factors={factors}
          onAdd={handleAddIfBlock}
          onCancel={() => setIfMode(false)}
        />
      )}

      <div
        style={{ border: "1px dashed gray", padding: 10, fontWeight: "bold" }}>
        {formulaItems.length === 0 ? (
          <em>No pricing logic defined yet...</em>
        ) : (
          formulaItems.map((item, idx) => (
            <span key={idx} style={{ marginRight: 5 }}>
              {item.type === "constant"
                ? parseFloat(item.value) // ✅ Ensure displayed constant is numeric
                : item.type === "parameter"
                ? `${item.label}${item.mode ? ` [${item.mode}]` : ""}`
                : item.type === "operator"
                ? item.value
                : item.type === "paren-open"
                ? "("
                : item.type === "paren-close"
                ? ")"
                : item.type === "if-block"
                ? `(IF (${item.conditions
                    .map((c, i) => {
                      const connector = i > 0 ? `${c.connector || ""} ` : "";
                      const paramType = factors.find(
                        (f) => f.label === c.parameter
                      )?.type;
                      const displayValue =
                        paramType === "variation"
                          ? factors
                              .find((f) => f.label === c.parameter)
                              ?.options.find((o) => o.value === c.value)
                              ?.label || c.value
                          : c.value;
                      return `${connector}${c.parameter} ${c.operator} ${displayValue}`;
                    })
                    .join(" ")}) THEN ${item.then} ELSE ${item.else})`
                : ""}
            </span>
          ))
        )}
      </div>
    </div>
  );
}

export default Step2PricingLogic;
