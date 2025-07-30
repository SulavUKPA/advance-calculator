import { useState } from "react";

export default function useFormulaBuilder(initialItems = []) {
  const [formulaItems, setFormulaItems] = useState(initialItems);
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  const pushItem = (item) => {
    setUndoStack([...undoStack, formulaItems]);
    setRedoStack([]);
    setFormulaItems([...formulaItems, item]);
  };

  const undo = () => {
    if (!undoStack.length) return;
    const prev = undoStack.pop();
    setRedoStack([formulaItems, ...redoStack]);
    setFormulaItems(prev);
    setUndoStack([...undoStack]);
  };

  const redo = () => {
    if (!redoStack.length) return;
    const next = redoStack.shift();
    setUndoStack([...undoStack, formulaItems]);
    setFormulaItems(next);
    setRedoStack([...redoStack]);
  };

  return {
    formulaItems,
    pushItem,
    undo,
    redo,
    setFormulaItems,
  };
}
