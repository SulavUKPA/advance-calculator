import { useState } from "react";

export default function useToggleSteps(initialState) {
  const [toggleSteps, setToggleSteps] = useState(initialState);

  const toggleStep = (step) => {
    setToggleSteps((prev) => ({ ...prev, [step]: !prev[step] }));
  };

  return { toggleSteps, toggleStep };
}
