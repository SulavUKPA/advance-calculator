"use client";

import { useState, useEffect } from "react";
import ServiceNameInput from "./components/ServiceNameInput";
import Step1ParameterBuilder from "./components/Step1ParameterBuilder";
import Step2PricingLogic from "./components/Step2PricingLogic";
import Step3TestCalculation from "./components/Step3TestCalculation";
import useToggleSteps from "./hooks/useToggleSteps";

function Page() {
  const [services, setServices] = useState([]);
  const [selectedServiceIndex, setSelectedServiceIndex] = useState(null);

  const [serviceName, setServiceName] = useState("");
  const [factors, setFactors] = useState([]);
  const [userInputs, setUserInputs] = useState({});
  const [output, setOutput] = useState(null);
  const [formulaItems, setFormulaItems] = useState([]);

  const { toggleSteps, toggleStep } = useToggleSteps({
    step1: true,
    step2: true,
    step3: true,
  });

  const sectionStyle = {
    cursor: "pointer",
    marginTop: 30,
    padding: "10px 0",
    borderBottom: "1px solid #ccc",
    fontSize: "1.2rem",
    transition: "color 0.2s",
  };

  const containerStyle = {
    padding: "20px",
    fontFamily: "Arial, sans-serif",
    maxWidth: "900px",
    margin: "0 auto",
    overflow: "auto",
    height: "100%",
    width: "100%",
    lineHeight: 1.6,
  };
  useEffect(() => {
    const saved = localStorage.getItem("services");
    if (saved) {
      setServices(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("services", JSON.stringify(services));
  }, [services]);

  const resetEditor = () => {
    setServiceName("");
    setFactors([]);
    setFormulaItems([]);
    setUserInputs({});
    setOutput(null);
    setSelectedServiceIndex(null);
  };

  const handleSave = () => {
    if (!serviceName.trim()) return alert("Service name is required");
    const newService = { serviceName, factors, formulaItems };
    const updated = [...services];

    if (selectedServiceIndex !== null) {
      updated[selectedServiceIndex] = newService;
    } else {
      updated.push(newService);
    }

    setServices(updated);
    alert("Service saved.");
  };

  const handleSelect = (index) => {
    const selected = services[index];
    setServiceName(selected.serviceName);
    setFactors(selected.factors);
    setFormulaItems(selected.formulaItems);
    setUserInputs({});
    setOutput(null);
    setSelectedServiceIndex(index);
  };

  const handleDelete = () => {
    if (selectedServiceIndex === null) return;
    if (!window.confirm("Delete this service?")) return;
    const updated = services.filter((_, i) => i !== selectedServiceIndex);
    setServices(updated);
    resetEditor();
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(services, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "services-config.json";
    a.click();
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target.result);
        if (Array.isArray(imported)) {
          setServices(imported);
          alert("Services imported successfully.");
        } else {
          alert("Invalid file format");
        }
      } catch {
        alert("Failed to import");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div style={containerStyle}>
      <div
        style={{
          marginBottom: 20,
          display: "flex",
          gap: 10,
          alignItems: "center",
        }}>
        <select
          value={selectedServiceIndex ?? ""}
          onChange={(e) => handleSelect(Number(e.target.value))}>
          <option value="">Select saved service</option>
          {services.map((s, i) => (
            <option key={i} value={i}>
              {s.serviceName}
            </option>
          ))}
        </select>

        <button onClick={resetEditor}>➕ New</button>
        <button onClick={handleSave}>💾 Save</button>
        <button onClick={handleDelete} disabled={selectedServiceIndex === null}>
          🗑️ Delete
        </button>
        <button onClick={handleExport}>📤 Export</button>
        <label style={{ cursor: "pointer" }}>
          📥 Import
          <input
            type="file"
            accept="application/json"
            style={{ display: "none" }}
            onChange={handleImport}
          />
        </label>
      </div>

      <h1 style={{ fontSize: "1.8rem", marginBottom: 20 }}>
        Service Configuration
      </h1>

      <ServiceNameInput
        serviceName={serviceName}
        setServiceName={setServiceName}
      />

      <h2
        onClick={() => toggleStep("step1")}
        style={sectionStyle}
        onMouseOver={(e) => (e.currentTarget.style.color = "#0070f3")}
        onMouseOut={(e) => (e.currentTarget.style.color = "inherit")}>
        Step 1: Define Input Parameters {toggleSteps.step1 ? "▼" : "▶"}
      </h2>
      {toggleSteps.step1 && (
        <Step1ParameterBuilder factors={factors} setFactors={setFactors} />
      )}

      <h2
        onClick={() => toggleStep("step2")}
        style={sectionStyle}
        onMouseOver={(e) => (e.currentTarget.style.color = "#0070f3")}
        onMouseOut={(e) => (e.currentTarget.style.color = "inherit")}>
        Step 2: Setup Pricing Logic {toggleSteps.step2 ? "▼" : "▶"}
      </h2>
      {toggleSteps.step2 && (
        <Step2PricingLogic
          factors={factors}
          formulaItems={formulaItems}
          setFormulaItems={setFormulaItems}
        />
      )}

      <h2
        onClick={() => toggleStep("step3")}
        style={sectionStyle}
        onMouseOver={(e) => (e.currentTarget.style.color = "#0070f3")}
        onMouseOut={(e) => (e.currentTarget.style.color = "inherit")}>
        Step 3: Test Calculation {toggleSteps.step3 ? "▼" : "▶"}
      </h2>
      {toggleSteps.step3 && (
        <Step3TestCalculation
          factors={factors}
          userInputs={userInputs}
          setUserInputs={setUserInputs}
          output={output}
          setOutput={setOutput}
          formulaItems={formulaItems}
        />
      )}
    </div>
  );
}

export default Page;
