// components/Step1ParameterBuilder.jsx
import { useState } from "react";

function Step1ParameterBuilder({ factors, setFactors }) {
  const [showForm, setShowForm] = useState(false);
  const [newFactor, setNewFactor] = useState({
    label: "",
    type: "variation",
    options: [],
  });
  const [optionLabel, setOptionLabel] = useState("");
  const [optionValue, setOptionValue] = useState("");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [rangeValue, setRangeValue] = useState("");
  const [editingIndex, setEditingIndex] = useState(null);

  const resetForm = () => {
    setNewFactor({ label: "", type: "variation", options: [] });
    setOptionLabel("");
    setOptionValue("");
    setMin("");
    setMax("");
    setRangeValue("");
    setEditingIndex(null);
  };

  const handleAddOption = () => {
    if (newFactor.type === "variation") {
      setNewFactor({
        ...newFactor,
        options: [
          ...newFactor.options,
          {
            label: optionLabel,
            value: parseFloat(optionValue.replace(/,/g, "")) || 0,
          },
        ],
      });
      setOptionLabel("");
      setOptionValue("");
    } else {
      setNewFactor({
        ...newFactor,
        options: [
          ...newFactor.options,
          {
            min: parseFloat(min.replace(/,/g, "")) || 0,
            max: parseFloat(max.replace(/,/g, "")) || 0,
            value: parseFloat(rangeValue.replace(/,/g, "")) || 0,
          },
        ],
      });
      setMin("");
      setMax("");
      setRangeValue("");
    }
  };

  const handleSave = () => {
    const updated = [...factors];
    if (editingIndex !== null) {
      updated[editingIndex] = newFactor;
    } else {
      updated.push(newFactor);
    }
    setFactors(updated);
    resetForm();
    setShowForm(false);
  };

  const handleEdit = (idx) => {
    setNewFactor({ ...factors[idx] });
    setEditingIndex(idx);
    setShowForm(true);
  };

  return (
    <div>
      <button
        onClick={() => {
          resetForm();
          setShowForm(true);
        }}>
        + Add Parameter
      </button>

      {showForm && (
        <div style={{ border: "1px solid #ccc", padding: 10, marginTop: 10 }}>
          <input
            placeholder="Label"
            value={newFactor.label}
            onChange={(e) =>
              setNewFactor({ ...newFactor, label: e.target.value })
            }
          />
          <select
            value={newFactor.type}
            onChange={(e) =>
              setNewFactor({ ...newFactor, type: e.target.value, options: [] })
            }>
            <option value="variation">Variation</option>
            <option value="range">Range</option>
          </select>

          {newFactor.type === "variation" ? (
            <div>
              <input
                placeholder="Option Label"
                value={optionLabel}
                onChange={(e) => setOptionLabel(e.target.value)}
              />
              <input
                placeholder="Option Value"
                value={optionValue}
                onChange={(e) => setOptionValue(e.target.value)}
              />
              <button onClick={handleAddOption}>Add Option</button>
              <ul style={{ marginTop: 10 }}>
                {newFactor.options.map((opt, i) => (
                  <li key={i}>
                    <input
                      value={opt.label}
                      onChange={(e) => {
                        const updated = [...newFactor.options];
                        updated[i].label = e.target.value;
                        setNewFactor({ ...newFactor, options: updated });
                      }}
                      style={{ width: "40%" }}
                    />
                    =
                    <input
                      value={opt.value}
                      onChange={(e) => {
                        const updated = [...newFactor.options];
                        updated[i].value = e.target.value;
                        setNewFactor({ ...newFactor, options: updated });
                      }}
                      style={{ width: "40%" }}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div>
              <input
                placeholder="Min"
                value={min}
                onChange={(e) => setMin(e.target.value)}
              />
              <input
                placeholder="Max"
                value={max}
                onChange={(e) => setMax(e.target.value)}
              />
              <input
                placeholder="Value"
                value={rangeValue}
                onChange={(e) => setRangeValue(e.target.value)}
              />
              <button onClick={handleAddOption}>Add Range</button>
              <ul style={{ marginTop: 10 }}>
                {newFactor.options.map((opt, i) => (
                  <li key={i}>
                    <input
                      value={opt.min}
                      onChange={(e) => {
                        const updated = [...newFactor.options];
                        updated[i].min = e.target.value;
                        setNewFactor({ ...newFactor, options: updated });
                      }}
                      style={{ width: "20%" }}
                    />
                    -
                    <input
                      value={opt.max}
                      onChange={(e) => {
                        const updated = [...newFactor.options];
                        updated[i].max = e.target.value;
                        setNewFactor({ ...newFactor, options: updated });
                      }}
                      style={{ width: "20%" }}
                    />
                    =
                    <input
                      value={opt.value}
                      onChange={(e) => {
                        const updated = [...newFactor.options];
                        updated[i].value = e.target.value;
                        setNewFactor({ ...newFactor, options: updated });
                      }}
                      style={{ width: "40%" }}
                    />
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
            <button onClick={handleSave}>
              {editingIndex !== null ? "Update" : "Save"}
            </button>
            <button
              onClick={() => {
                resetForm();
                setShowForm(false);
              }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <ul style={{ marginTop: 20 }}>
        {factors.map((f, idx) => (
          <li key={idx}>
            <strong>{f.label}</strong> ({f.type})
            <ul>
              {f.options.map((opt, i) => (
                <li key={i}>
                  {f.type === "variation"
                    ? `${opt.label} = ${opt.value}`
                    : `${opt.min}‑${opt.max} = ${opt.value}`}
                </li>
              ))}
            </ul>
            <button onClick={() => handleEdit(idx)}>Edit</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Step1ParameterBuilder;
