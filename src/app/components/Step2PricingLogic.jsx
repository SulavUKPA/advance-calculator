// components/Step2PricingLogic.jsx
import { useState } from "react";
import AddFactorForm from "./AddFactorForm";
import IfBlockBuilder from "./IfBlockBuilder";

function Step2PricingLogic({ factors, formulaItems, setFormulaItems }) {
  console.log("formulaItems", formulaItems);
  const [showAddFactor, setShowAddFactor] = useState(false);
  const [showIfBlock, setShowIfBlock] = useState(false);

  const [ifConditions, setIfConditions] = useState([]);
  const [logicConnectors, setLogicConnectors] = useState([]);
  const [ifThenValue, setIfThenValue] = useState("");
  const [ifElseValue, setIfElseValue] = useState("");

  const addOperator = (op) => {
    setFormulaItems([...formulaItems, { type: "operator", value: op }]);
  };

  const addParenthesis = (paren) => {
    setFormulaItems([
      ...formulaItems,
      { type: paren === "(" ? "paren-open" : "paren-close" },
    ]);
  };

  const handleAddFactor = (factor) => {
    if (factor.type === "parameter") {
      const param = factors.find((f) => f.label === factor.label);
      if (param && param.type === "numeric" && param.options?.length > 0) {
        const minMax = param.options.map((opt) => ({
          min: opt.min,
          max: opt.max,
        }));
        factor.ranges = minMax;
      }
    }

    setFormulaItems([...formulaItems, factor]);
    setShowAddFactor(false);
  };

  const handleAddIfBlock = () => {
    setFormulaItems([
      ...formulaItems,
      {
        type: "if-block",
        conditions: ifConditions.map((cond, i) => ({
          ...cond,
          connector: i > 0 ? logicConnectors[i - 1] : null,
        })),
        then: ifThenValue,
        else: ifElseValue,
      },
    ]);
    setShowIfBlock(false);
    setIfConditions([]);
    setLogicConnectors([]);
    setIfThenValue("");
    setIfElseValue("");
  };

  const handleUndo = () => {
    setFormulaItems(formulaItems.slice(0, -1));
  };

  const handleRedo = () => {
    // Optional: implement redo stack if needed
    alert("Redo not implemented yet.");
  };

  return (
    <div style={{ marginTop: 20 }}>
      <h3>Setup Pricing Formula</h3>

      <div
        style={{
          display: "flex",
          gap: 10,
          flexWrap: "wrap",
          marginBottom: 10,
        }}>
        <button onClick={() => setShowAddFactor(true)}>
          + Add Parameter/Constant
        </button>
        <button onClick={() => addOperator("+")}>+</button>
        <button onClick={() => addOperator("-")}>-</button>
        <button onClick={() => addOperator("*")}>*</button>
        <button onClick={() => addOperator("/")}>/</button>
        <button onClick={() => addParenthesis("(")}>(</button>
        <button onClick={() => addParenthesis(")")}> )</button>
        <button onClick={() => setShowIfBlock(true)}>+ Add IF Block</button>
        <button onClick={handleUndo}>Undo</button>
        <button onClick={handleRedo}>Redo</button>
      </div>

      {showAddFactor && (
        <AddFactorForm
          factors={factors}
          onAdd={handleAddFactor}
          setShowAddFactor={setShowAddFactor}
        />
      )}

      {showIfBlock && (
        <IfBlockBuilder
          factors={factors}
          onAdd={(block) => {
            setFormulaItems([...formulaItems, block]);
            setShowIfBlock(false);
          }}
        />
      )}

      <div style={{ marginTop: 10 }}>
        <h4>Formula Preview:</h4>
        <div
          style={{
            border: "1px dashed gray",
            padding: 10,
            fontWeight: "bold",
          }}>
          {formulaItems.length === 0 ? (
            <em>No pricing logic defined yet...</em>
          ) : (
            <>
              {formulaItems.map((item, index) => {
                if (item.type === "constant")
                  return <span key={index}>{item.value} </span>;
                if (item.type === "parameter")
                  return (
                    <span key={index}>
                      {item.label} [{item.mode}]{" "}
                    </span>
                  );
                if (item.type === "operator")
                  return <span key={index}>{item.value} </span>;
                if (item.type === "paren-open")
                  return <span key={index}>( </span>;
                if (item.type === "paren-close")
                  return <span key={index}>) </span>;
                if (item.type === "if-block") {
                  return (
                    <span>
                      (IF(
                      {item.conditions.map((cond, index) => (
                        <span key={index}>
                          {cond.parameter} {cond.operator} "{cond.value}"
                          {index < item.conditions.length - 1 &&
                            ` ${cond.connector} `}
                        </span>
                      ))}
                      ) THEN: {item.then} ELSE: {item.else})
                    </span>
                  );
                }
                return null;
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Step2PricingLogic;
