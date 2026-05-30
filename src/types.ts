export type FieldType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'date'
  | 'uuid'
  | 'text'
  | 'float'
  | 'json'
  | string; // custom (reference to another schema)

export interface SchemaField {
  id: string;
  name: string;
  type: FieldType;
  isPrimary?: boolean;
  isNullable?: boolean;
  isUnique?: boolean;
}

export interface SchemaNodeData extends Record<string, unknown> {
  label: string;
  fields: SchemaField[];
  color: string;
}
