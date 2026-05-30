import { create } from 'zustand';
import {
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  type Node,
  type Edge,
  type Connection,
  type NodeChange,
  type EdgeChange,
} from '@xyflow/react';
import { v4 as uuidv4 } from 'uuid';
import type { SchemaNodeData, SchemaField } from './types';

const COLORS = [
  '#6366f1', '#f43f5e', '#10b981', '#f59e0b',
  '#3b82f6', '#a855f7', '#14b8a6', '#ef4444',
];

const makeField = (name: string, type: string, isPrimary = false): SchemaField => ({
  id: uuidv4(),
  name,
  type,
  isPrimary,
});

const initialNodes: Node<SchemaNodeData>[] = [
  {
    id: 'post',
    type: 'schemaNode',
    position: { x: 80, y: 80 },
    data: {
      label: 'Post',
      color: COLORS[0],
      fields: [
        makeField('id', 'number', true),
        makeField('title', 'string'),
        makeField('author', 'User'),
        makeField('comment', 'Comment'),
      ],
    },
  },
  {
    id: 'user',
    type: 'schemaNode',
    position: { x: 480, y: 80 },
    data: {
      label: 'User',
      color: COLORS[1],
      fields: [
        makeField('id', 'number', true),
        makeField('name', 'string'),
        makeField('email', 'string'),
      ],
    },
  },
  {
    id: 'comment',
    type: 'schemaNode',
    position: { x: 80, y: 380 },
    data: {
      label: 'Comment',
      color: COLORS[2],
      fields: [
        makeField('id', 'number', true),
        makeField('text', 'string'),
      ],
    },
  },
];

const initialEdges: Edge[] = [
  {
    id: 'post-user',
    type: 'deletable',
    source: 'post',
    target: 'user',
    sourceHandle: null,
    targetHandle: null,
    animated: true,
    style: { stroke: '#6366f1', strokeWidth: 2 },
    label: 'author',
  },
  {
    id: 'post-comment',
    type: 'deletable',
    source: 'post',
    target: 'comment',
    animated: true,
    style: { stroke: '#10b981', strokeWidth: 2 },
    label: 'comment',
  },
];

interface StoreState {
  nodes: Node<SchemaNodeData>[];
  edges: Edge[];
  colorIndex: number;
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addSchema: (label: string) => void;
  deleteSchema: (id: string) => void;
  updateSchemaLabel: (id: string, label: string) => void;
  addField: (nodeId: string) => void;
  updateField: (nodeId: string, fieldId: string, patch: Partial<SchemaField>) => void;
  deleteField: (nodeId: string, fieldId: string) => void;
  deleteEdge: (edgeId: string) => void;
}

export const useStore = create<StoreState>((set, get) => ({
  nodes: initialNodes,
  edges: initialEdges,
  colorIndex: 3,

  onNodesChange: (changes) =>
    set({ nodes: applyNodeChanges(changes, get().nodes) as Node<SchemaNodeData>[] }),

  onEdgesChange: (changes) =>
    set({ edges: applyEdgeChanges(changes, get().edges) }),

  onConnect: (connection) => {
    const sourceNode = get().nodes.find((n) => n.id === connection.source);
    const edge: Edge = {
      ...connection,
      id: uuidv4(),
      type: 'deletable',
      animated: true,
      style: { stroke: sourceNode?.data.color ?? '#6366f1', strokeWidth: 2 },
    };
    set({ edges: addEdge(edge, get().edges) });
  },

  addSchema: (label) => {
    const { colorIndex } = get();
    const id = uuidv4();
    const newNode: Node<SchemaNodeData> = {
      id,
      type: 'schemaNode',
      position: { x: Math.random() * 400 + 100, y: Math.random() * 300 + 100 },
      data: {
        label,
        color: COLORS[colorIndex % COLORS.length],
        fields: [makeField('id', 'number', true)],
      },
    };
    set({ nodes: [...get().nodes, newNode], colorIndex: colorIndex + 1 });
  },

  deleteSchema: (id) => {
    set({
      nodes: get().nodes.filter((n) => n.id !== id),
      edges: get().edges.filter((e) => e.source !== id && e.target !== id),
    });
  },

  updateSchemaLabel: (id, label) => {
    set({
      nodes: get().nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, label } } : n
      ),
    });
  },

  addField: (nodeId) => {
    const field = makeField('field', 'string');
    set({
      nodes: get().nodes.map((n) =>
        n.id === nodeId
          ? { ...n, data: { ...n.data, fields: [...n.data.fields, field] } }
          : n
      ),
    });
  },

  updateField: (nodeId, fieldId, patch) => {
    set({
      nodes: get().nodes.map((n) =>
        n.id === nodeId
          ? {
              ...n,
              data: {
                ...n.data,
                fields: n.data.fields.map((f) =>
                  f.id === fieldId ? { ...f, ...patch } : f
                ),
              },
            }
          : n
      ),
    });
  },

  deleteField: (nodeId, fieldId) => {
    set({
      nodes: get().nodes.map((n) =>
        n.id === nodeId
          ? { ...n, data: { ...n.data, fields: n.data.fields.filter((f) => f.id !== fieldId) } }
          : n
      ),
    });
  },

  deleteEdge: (edgeId) => {
    set({ edges: get().edges.filter((e) => e.id !== edgeId) });
  },
}));
