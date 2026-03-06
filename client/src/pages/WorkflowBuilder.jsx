import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
    ReactFlow,
    MiniMap,
    Controls,
    Background,
    useNodesState,
    useEdgesState,
    addEdge,
    MarkerType,
    BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useAuth } from '../context/AuthContext';
import { nodeTypes } from '../components/workflow/CustomNodes';

const defaultEdgeOptions = {
    animated: true,
    markerEnd: { type: MarkerType.ArrowClosed, color: '#6366f1' },
    style: { stroke: '#6366f1', strokeWidth: 2 },
};

const paletteItems = [
    { type: 'startNode', label: 'Start', color: 'green', icon: '▶' },
    { type: 'decisionNode', label: 'Decision', color: 'blue', icon: '◆' },
    { type: 'trainingNode', label: 'Training', color: 'purple', icon: '📚' },
    { type: 'interviewNode', label: 'Interview', color: 'cyan', icon: '🎯' },
    { type: 'offerNode', label: 'Offer/Hire', color: 'pink', icon: '📋' },
    { type: 'endNode', label: 'End', color: 'red', icon: '⏹' },
];

const defaultNodeData = {
    startNode: { label: 'Project Start' },
    endNode: { label: 'Process Complete' },
    decisionNode: { label: 'Decision Point', question: 'Is the project on-site or off-site?', value: '' },
    trainingNode: { label: 'Training', trainingType: 'computer', vendor: '', paidBy: 'abc' },
    interviewNode: { label: 'Client Interview' },
    offerNode: { label: 'Offer & Hire' },
};

let nodeId = 100;
const getId = () => `node-${nodeId++}`;

export default function WorkflowBuilder() {
    const { id } = useParams();
    const { api, isManager } = useAuth();
    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);
    const [project, setProject] = useState(null);
    const [selectedNode, setSelectedNode] = useState(null);
    const [saveMsg, setSaveMsg] = useState('');
    const [validationError, setValidationError] = useState('');
    const reactFlowWrapper = useRef(null);
    const [reactFlowInstance, setReactFlowInstance] = useState(null);

    useEffect(() => {
        loadWorkflow();
    }, [id]);

    const loadWorkflow = async () => {
        try {
            const p = await api(`/projects/${id}`);
            setProject(p);
            const wf = await api(`/workflows/${id}`);
            if (wf.definition && wf.definition.nodes) {
                setNodes(wf.definition.nodes);
                setEdges(wf.definition.edges || []);
            } else {
                // Default starter workflow
                setNodes([
                    { id: 'start-1', type: 'startNode', position: { x: 300, y: 50 }, data: { label: 'Project Start' } },
                    { id: 'end-1', type: 'endNode', position: { x: 300, y: 200 }, data: { label: 'Process Complete' } },
                ]);
                setEdges([
                    { id: 'e-start-end', source: 'start-1', target: 'end-1', ...defaultEdgeOptions },
                ]);
            }
        } catch (err) { console.error(err); }
    };

    const onConnect = useCallback(
        (params) => setEdges((eds) => addEdge({ ...params, ...defaultEdgeOptions }, eds)),
        [setEdges]
    );

    const onNodeClick = useCallback((event, node) => {
        setSelectedNode(node);
    }, []);

    const onPaneClick = useCallback(() => {
        setSelectedNode(null);
    }, []);

    const onDragStart = (event, nodeType) => {
        event.dataTransfer.setData('application/reactflow', nodeType);
        event.dataTransfer.effectAllowed = 'move';
    };

    const onDragOver = useCallback((event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
    }, []);

    const onDrop = useCallback(
        (event) => {
            event.preventDefault();
            const type = event.dataTransfer.getData('application/reactflow');
            if (!type || !reactFlowInstance) return;

            const position = reactFlowInstance.screenToFlowPosition({
                x: event.clientX,
                y: event.clientY,
            });

            const newNode = {
                id: getId(),
                type,
                position,
                data: { ...defaultNodeData[type] },
            };

            setNodes((nds) => nds.concat(newNode));
        },
        [reactFlowInstance, setNodes]
    );

    const updateNodeData = (key, value) => {
        if (!selectedNode) return;
        setNodes((nds) =>
            nds.map((n) =>
                n.id === selectedNode.id
                    ? { ...n, data: { ...n.data, [key]: value } }
                    : n
            )
        );
        setSelectedNode((prev) => prev ? { ...prev, data: { ...prev.data, [key]: value } } : null);
    };

    const deleteSelectedNode = () => {
        if (!selectedNode) return;
        setNodes((nds) => nds.filter((n) => n.id !== selectedNode.id));
        setEdges((eds) => eds.filter((e) => e.source !== selectedNode.id && e.target !== selectedNode.id));
        setSelectedNode(null);
    };

    const validate = () => {
        const trainingNodes = nodes.filter((n) => n.type === 'trainingNode');
        if (project?.type === 'on-site' && trainingNodes.length < 2) {
            setValidationError(`On-site projects require at least 2 training nodes. Currently: ${trainingNodes.length}`);
            return false;
        }
        const startNodes = nodes.filter((n) => n.type === 'startNode');
        const endNodes = nodes.filter((n) => n.type === 'endNode');
        if (startNodes.length === 0) {
            setValidationError('Workflow must have a Start node');
            return false;
        }
        if (endNodes.length === 0) {
            setValidationError('Workflow must have an End node');
            return false;
        }
        setValidationError('');
        return true;
    };

    const saveWorkflow = async () => {
        if (!validate()) return;
        try {
            await api(`/workflows/${id}`, {
                method: 'PUT',
                body: JSON.stringify({
                    name: `${project?.name} Workflow`,
                    definition: { nodes, edges },
                }),
            });
            setSaveMsg('✅ Workflow saved successfully!');
            setTimeout(() => setSaveMsg(''), 3000);
        } catch (err) {
            setValidationError(err.message);
        }
    };

    const decisionQuestions = [
        'Is the project on-site or off-site?',
        'Is training required?',
        'Which trainings are needed?',
        'Is certification required?',
        'Who will pay for training?',
    ];

    if (!project) return <div className="empty-state"><p>Loading...</p></div>;

    return (
        <div className="workflow-page">
            <div className="workflow-toolbar">
                <div className="workflow-toolbar-left">
                    <Link to={`/projects/${id}`} className="btn btn-secondary btn-sm">← Back to Project</Link>
                    <div>
                        <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                            ⚡ Workflow Builder
                        </h2>
                        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {project.name} · <span className={`badge ${project.type === 'on-site' ? 'badge-info' : 'badge-purple'}`}>{project.type}</span>
                        </p>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    {saveMsg && <span style={{ color: 'var(--success)', fontSize: '0.85rem', fontWeight: 600 }}>{saveMsg}</span>}
                    {isManager && <button className="btn btn-primary" onClick={saveWorkflow}>💾 Save Workflow</button>}
                </div>
            </div>

            {validationError && (
                <div className="validation-msg error">⚠️ {validationError}</div>
            )}

            {project.type === 'on-site' && (
                <div className="validation-msg" style={{ background: 'rgba(59,130,246,0.08)', color: 'var(--info)', border: '1px solid rgba(59,130,246,0.2)', marginBottom: '8px' }}>
                    ⓘ On-site project: minimum 2 training nodes required. Current: {nodes.filter(n => n.type === 'trainingNode').length}
                </div>
            )}

            {/* Draggable Node Palette */}
            {isManager && (
                <div className="node-palette">
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', alignSelf: 'center', marginRight: '8px' }}>DRAG TO ADD:</span>
                    {paletteItems.map((item) => (
                        <div
                            key={item.type}
                            className="palette-item"
                            onDragStart={(e) => onDragStart(e, item.type)}
                            draggable
                        >
                            <span className={`dot ${item.color}`} />
                            {item.icon} {item.label}
                        </div>
                    ))}
                </div>
            )}

            <div className="workflow-canvas" ref={reactFlowWrapper} style={{ marginTop: '12px' }}>
                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={isManager ? onNodesChange : undefined}
                    onEdgesChange={isManager ? onEdgesChange : undefined}
                    onConnect={isManager ? onConnect : undefined}
                    onNodeClick={onNodeClick}
                    onPaneClick={onPaneClick}
                    onInit={setReactFlowInstance}
                    onDrop={isManager ? onDrop : undefined}
                    onDragOver={isManager ? onDragOver : undefined}
                    nodeTypes={nodeTypes}
                    defaultEdgeOptions={defaultEdgeOptions}
                    fitView
                    attributionPosition="bottom-left"
                    nodesDraggable={isManager}
                    nodesConnectable={isManager}
                    elementsSelectable={true}
                    style={{ background: 'var(--bg-primary)' }}
                >
                    <Controls />
                    <MiniMap
                        nodeStrokeColor="#6366f1"
                        nodeColor="#1e1e42"
                        nodeBorderRadius={8}
                    />
                    <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#2a2a5a" />
                </ReactFlow>

                {/* Node Editor Panel */}
                {selectedNode && isManager && (
                    <div className="node-editor">
                        <h3>
                            Edit Node
                            <button className="btn-icon" onClick={() => setSelectedNode(null)} style={{ width: '24px', height: '24px', fontSize: '0.8rem' }}>✕</button>
                        </h3>

                        <div className="form-group">
                            <label>Label</label>
                            <input
                                value={selectedNode.data.label || ''}
                                onChange={(e) => updateNodeData('label', e.target.value)}
                            />
                        </div>

                        {selectedNode.type === 'decisionNode' && (
                            <>
                                <div className="form-group">
                                    <label>Question</label>
                                    <select
                                        value={selectedNode.data.question || ''}
                                        onChange={(e) => updateNodeData('question', e.target.value)}
                                    >
                                        <option value="">Select a question...</option>
                                        {decisionQuestions.map((q) => (
                                            <option key={q} value={q}>{q}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Answer / Value</label>
                                    <input
                                        value={selectedNode.data.value || ''}
                                        onChange={(e) => updateNodeData('value', e.target.value)}
                                        placeholder="e.g. on-site, yes, no"
                                    />
                                </div>
                            </>
                        )}

                        {selectedNode.type === 'trainingNode' && (
                            <>
                                <div className="form-group">
                                    <label>Training Type</label>
                                    <select
                                        value={selectedNode.data.trainingType || 'computer'}
                                        onChange={(e) => updateNodeData('trainingType', e.target.value)}
                                    >
                                        <option value="computer">💻 Computer Skills</option>
                                        <option value="business">📊 Business Skills</option>
                                        <option value="logic">🧠 Logic Skills</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Vendor</label>
                                    <input
                                        value={selectedNode.data.vendor || ''}
                                        onChange={(e) => updateNodeData('vendor', e.target.value)}
                                        placeholder="Vendor name"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Paid By</label>
                                    <select
                                        value={selectedNode.data.paidBy || 'abc'}
                                        onChange={(e) => updateNodeData('paidBy', e.target.value)}
                                    >
                                        <option value="abc">ABC Corp</option>
                                        <option value="client">Client</option>
                                        <option value="trainee">Trainee</option>
                                    </select>
                                </div>
                            </>
                        )}

                        <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
                            <button className="btn btn-danger btn-sm" onClick={deleteSelectedNode} style={{ width: '100%' }}>
                                🗑️ Delete Node
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
