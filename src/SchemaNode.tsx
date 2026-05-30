import { memo, useState, useCallback } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { useShallow } from 'zustand/react/shallow';
import type { SchemaNodeData, SchemaField } from './types';
import { useStore } from './store';

const PRIMITIVE_TYPES = ['string', 'number', 'boolean', 'date', 'uuid', 'text', 'float', 'json'];

const TYPE_COLORS: Record<string, string> = {
  number: '#f59e0b',
  string: '#10b981',
  boolean: '#3b82f6',
  date: '#a855f7',
  uuid: '#ef4444',
  text: '#14b8a6',
  float: '#f97316',
  json: '#6366f1',
};

function FieldRow({
  field,
  nodeId,
  schemaLabels,
}: {
  field: SchemaField;
  nodeId: string;
  schemaLabels: string[];
}) {
  const updateField = useStore((s) => s.updateField);
  const deleteField = useStore((s) => s.deleteField);
  const [editingName, setEditingName] = useState(false);
  const [editingType, setEditingType] = useState(false);
  const [nameVal, setNameVal] = useState(field.name);

  const isSchemaRef = schemaLabels.includes(field.type);
  const typeColor = isSchemaRef
    ? '#94a3b8'
    : TYPE_COLORS[field.type] ?? '#94a3b8';

  const commitName = () => {
    updateField(nodeId, field.id, { name: nameVal });
    setEditingName(false);
  };

  return (
    <div className="field-row">
      <Handle
        type="source"
        position={Position.Right}
        id={`${nodeId}-${field.id}-src`}
        className="field-handle"
        style={{ top: 'auto', right: -8 }}
      />
      <Handle
        type="target"
        position={Position.Left}
        id={`${nodeId}-${field.id}-tgt`}
        className="field-handle"
        style={{ top: 'auto', left: -8 }}
      />

      {field.isPrimary && <span className="pk-badge">PK</span>}

      {editingName ? (
        <input
          className="field-name-input"
          value={nameVal}
          autoFocus
          onChange={(e) => setNameVal(e.target.value)}
          onBlur={commitName}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitName();
            if (e.key === 'Escape') setEditingName(false);
          }}
        />
      ) : (
        <span className="field-name" onDoubleClick={() => setEditingName(true)}>
          {field.name}
        </span>
      )}

      {editingType ? (
        <select
          className="field-type-select"
          value={field.type}
          autoFocus
          onChange={(e) => {
            updateField(nodeId, field.id, { type: e.target.value });
            setEditingType(false);
          }}
          onBlur={() => setEditingType(false)}
        >
          <optgroup label="Primitives">
            {PRIMITIVE_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </optgroup>
          {schemaLabels.length > 0 && (
            <optgroup label="Schemas">
              {schemaLabels.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </optgroup>
          )}
        </select>
      ) : (
        <span
          className={`field-type ${isSchemaRef ? 'field-type--ref' : ''}`}
          style={{
            color: isSchemaRef ? '#c084fc' : typeColor,
            borderColor: isSchemaRef ? '#a855f740' : typeColor + '40',
            background: isSchemaRef ? '#a855f715' : typeColor + '15',
          }}
          onDoubleClick={() => setEditingType(true)}
          title={isSchemaRef ? `Reference to ${field.type} schema` : field.type}
        >
          {isSchemaRef && <span className="ref-icon">⇢</span>}
          {field.type}
        </span>
      )}

      {!field.isPrimary && (
        <button
          className="field-delete"
          onClick={() => deleteField(nodeId, field.id)}
          title="Remove field"
        >
          ×
        </button>
      )}
    </div>
  );
}

function SchemaNode({ data, id }: NodeProps) {
  const schemaData = data as SchemaNodeData;
  const addField = useStore((s) => s.addField);
  const deleteSchema = useStore((s) => s.deleteSchema);
  const updateSchemaLabel = useStore((s) => s.updateSchemaLabel);

  // Get all schema labels except this node's own — useShallow prevents new-array re-render loops
  const schemaLabels = useStore(
    useShallow((s) =>
      s.nodes
        .map((n) => (n.data as SchemaNodeData).label)
        .filter((l) => l !== schemaData.label)
    )
  );

  const [editingLabel, setEditingLabel] = useState(false);
  const [labelVal, setLabelVal] = useState(schemaData.label);

  const handleAddField = useCallback(() => addField(id), [addField, id]);
  const handleDelete = useCallback(() => deleteSchema(id), [deleteSchema, id]);

  const commitLabel = () => {
    updateSchemaLabel(id, labelVal);
    setEditingLabel(false);
  };

  return (
    <div className="schema-node" style={{ '--node-color': schemaData.color } as React.CSSProperties}>
      <Handle type="target" position={Position.Top} className="node-handle top-handle" />
      <Handle type="source" position={Position.Bottom} className="node-handle bottom-handle" />

      <div className="node-header" style={{ background: schemaData.color }}>
        <div className="header-icon">⬡</div>
        {editingLabel ? (
          <input
            className="label-input"
            value={labelVal}
            autoFocus
            onChange={(e) => setLabelVal(e.target.value)}
            onBlur={commitLabel}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitLabel();
              if (e.key === 'Escape') setEditingLabel(false);
            }}
          />
        ) : (
          <span className="node-label" onDoubleClick={() => setEditingLabel(true)}>
            {schemaData.label}
          </span>
        )}
        <button className="node-delete-btn" onClick={handleDelete} title="Delete schema">×</button>
      </div>

      <div className="node-fields">
        {schemaData.fields.map((field) => (
          <FieldRow key={field.id} field={field} nodeId={id} schemaLabels={schemaLabels} />
        ))}
      </div>

      <button className="add-field-btn" onClick={handleAddField}>
        + Add Field
      </button>
    </div>
  );
}

export default memo(SchemaNode);
