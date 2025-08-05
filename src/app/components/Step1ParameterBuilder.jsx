// Step1ParameterBuilder.jsx
import { useState } from "react";

function Step1ParameterBuilder({ factors, setFactors }) {
  const [formType, setFormType] = useState(null);
  const [paramName, setParamName] = useState("");
  const [options, setOptions] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);
  const [errors, setErrors] = useState({});

  const resetForm = () => {
    setFormType(null);
    setParamName("");
    setOptions([]);
    setErrors({});
    setEditingIndex(null);
  };

  const handleAddOption = () => {
    setOptions([...options, ""]);
  };

  const handleOptionChange = (index, value) => {
    const newOpts = [...options];

    newOpts[index] = value;
    setOptions(newOpts);
  };

  const handleOptionRemove = (index) => {
    const newOpts = [...options];
    newOpts.splice(index, 1);
    setOptions(newOpts);
  };

  const validate = () => {
    const errs = {};
    if (!paramName.trim()) errs.paramName = "Parameter name is required.";
    const exists = factors.some(
      (f, idx) =>
        f.label.toLowerCase() === paramName.trim().toLowerCase() &&
        f.type === formType &&
        idx !== editingIndex
    );
    if (exists)
      errs.paramName = `${
        formType === "text" ? "Text" : "Numeric"
      } Parameter with same name already exists.`;
    return errs;
  };

  const handleSave = () => {
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    const newParam = {
      label: paramName.trim(),
      type: formType,
      options:
        formType === "text"
          ? options.filter(Boolean).map((v) => ({ label: v, value: 0 }))
          : options
              .filter((o) => o.min && o.max)
              .map((o) => ({ ...o, value: 0 })),
    };

    if (editingIndex !== null) {
      const updated = [...factors];
      updated[editingIndex] = newParam;
      setFactors(updated);
    } else {
      setFactors([...factors, newParam]);
    }
    resetForm();
  };

  const handleEdit = (index) => {
    const item = factors[index];
    setFormType(item.type);
    setParamName(item.label);
    setOptions(
      item.type === "text"
        ? item.options.map((opt) => opt.label)
        : item.options.map((opt) => ({ min: opt.min, max: opt.max }))
    );
    setEditingIndex(index);
  };

  const handleDelete = (index) => {
    const updated = [...factors];
    updated.splice(index, 1);
    setFactors(updated);
  };

  return (
    <div style={{ border: "1px solid #ccc", padding: 15 }}>
      <h3>Step 1: Define Input Parameters</h3>

      <div style={{ marginBottom: 10 }}>
        <button
          onClick={() => {
            resetForm();
            setFormType("text");
          }}>
          + Add Text Input Parameter
        </button>
        <button
          onClick={() => {
            resetForm();
            setFormType("numeric");
          }}
          style={{ marginLeft: 10 }}>
          + Add Numeric Input Parameter
        </button>
      </div>

      {formType && (
        <div style={{ padding: 10, border: "1px solid #ddd" }}>
          <h4>
            {editingIndex !== null ? "Edit" : "Add"}{" "}
            {formType === "text" ? "Text" : "Numeric"} Parameter
          </h4>
          <input
            type="text"
            placeholder="Parameter Name"
            value={paramName}
            onChange={(e) => setParamName(e.target.value)}
            style={{ display: "block", marginBottom: 5 }}
          />
          {errors.paramName && (
            <span style={{ color: "red" }}>{errors.paramName}</span>
          )}

          <div style={{ marginTop: 10 }}>
            <strong>Options (optional)</strong>
            {formType === "text"
              ? options.map((opt, i) => (
                  <div
                    key={i}
                    style={{ display: "flex", gap: 5, marginBottom: 5 }}>
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => handleOptionChange(i, e.target.value)}
                    />
                    <button onClick={() => handleOptionRemove(i)}>
                      Remove
                    </button>
                  </div>
                ))
              : options.map((opt, i) => (
                  <div
                    key={i}
                    style={{ display: "flex", gap: 5, marginBottom: 5 }}>
                    <input
                      type="number"
                      placeholder="Min"
                      value={opt.min}
                      onChange={(e) =>
                        handleOptionChange(i, { ...opt, min: e.target.value })
                      }
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      value={opt.max}
                      onChange={(e) =>
                        handleOptionChange(i, { ...opt, max: e.target.value })
                      }
                    />
                    <button onClick={() => handleOptionRemove(i)}>
                      Remove
                    </button>
                  </div>
                ))}
            <div>
              <button
                onClick={() => handleAddOption()}
                style={{ marginTop: 5 }}>
                + Add Option
              </button>
            </div>
            <div style={{ marginTop: 10 }}>
              <button onClick={handleSave}>Save Parameter</button>
              <button
                style={{ marginLeft: 8 }}
                onClick={() => {
                  resetForm();
                  setFormType(null);
                }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <h4>Added Input Parameters</h4>
      {factors.map((f, i) => (
        <div
          key={i}
          style={{ border: "1px solid #eee", padding: 10, marginBottom: 10 }}>
          <strong>
            {f.label} ({f.type.toUpperCase()} Input Parameter){" "}
          </strong>
          <div style={{ marginTop: 5 }}>
            {f.options.length ? (
              f.type === "text" ? (
                <ul>
                  {f.options.map((o, idx) => (
                    <li key={idx}>{o.label}</li>
                  ))}
                </ul>
              ) : (
                <ul>
                  {f.options.map((o, idx) => (
                    <li key={idx}>
                      {o.min} – {o.max}
                    </li>
                  ))}
                </ul>
              )
            ) : (
              <em>No options</em>
            )}
          </div>
          <button onClick={() => handleEdit(i)}>Edit</button>
          <button onClick={() => handleDelete(i)} style={{ marginLeft: 5 }}>
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}

export default Step1ParameterBuilder;
