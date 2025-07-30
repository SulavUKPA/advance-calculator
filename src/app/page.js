// Page.jsx
"use client";

import { useState } from "react";

// Component imports
import ServiceNameInput from "./components/ServiceNameInput";
import Step1ParameterBuilder from "./components/Step1ParameterBuilder";
import Step2PricingLogic from "./components/Step2PricingLogic";
import Step3TestCalculation from "./components/Step3TestCalculation";
import useToggleSteps from "./hooks/useToggleSteps";

function Page() {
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

  return (
    <div
      style={{
        padding: 20,
        fontFamily: "Arial",
        maxWidth: 900,
        margin: "0 auto",
      }}>
      <ServiceNameInput
        serviceName={serviceName}
        setServiceName={setServiceName}
      />

      <h2 onClick={() => toggleStep("step1")} style={{ cursor: "pointer" }}>
        Step 1: Define Input Parameters {toggleSteps.step1 ? "▼" : "▶"}
      </h2>
      {toggleSteps.step1 && (
        <Step1ParameterBuilder factors={factors} setFactors={setFactors} />
      )}

      <h2
        onClick={() => toggleStep("step2")}
        style={{ cursor: "pointer", marginTop: 30 }}>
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
        style={{ cursor: "pointer", marginTop: 30 }}>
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
