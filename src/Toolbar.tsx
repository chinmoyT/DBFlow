import { useState } from "react";
import { useStore } from "./store";

export default function Toolbar() {
  const addSchema = useStore((s) => s.addSchema);
  const [name, setName] = useState("");
  const [open, setOpen] = useState(false);

  const handleAdd = () => {
    if (name.trim()) {
      addSchema(name.trim());
      setName("");
      setOpen(false);
    }
  };

  return (
    <div className="toolbar">
      <div className="toolbar-brand">
        <span className="brand-icon">◈</span>
        <span className="brand-name">DBFlow</span>
      </div>

      <div className="toolbar-actions">
        {open ? (
          <div className="add-schema-form">
            <input
              className="schema-name-input"
              placeholder="Schema name…"
              value={name}
              autoFocus
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAdd();
                if (e.key === "Escape") setOpen(false);
              }}
            />
            <button className="btn btn-primary" onClick={handleAdd}>
              Create
            </button>
            <button className="btn btn-ghost" onClick={() => setOpen(false)}>
              Cancel
            </button>
          </div>
        ) : (
          <button className="btn btn-primary" onClick={() => setOpen(true)}>
            + New Schema
          </button>
        )}
      </div>

      {/* <div className="toolbar-hints">
        <span>Double-click labels to edit</span>
        <span>·</span>
        <span>Drag from handles to connect</span>
      </div> */}
    </div>
  );
}
