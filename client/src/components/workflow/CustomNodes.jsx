import { Handle, Position } from '@xyflow/react';

export function StartNode({ data }) {
    return (
        <div className="workflow-node start-node">
            <div className="node-header">
                <div className="node-dot" style={{ background: 'var(--success)' }} />
                <span className="node-title">{data.label || 'Project Start'}</span>
            </div>
            <div className="node-subtitle">Process begins here</div>
            <Handle type="source" position={Position.Bottom} />
        </div>
    );
}

export function EndNode({ data }) {
    return (
        <div className="workflow-node end-node">
            <Handle type="target" position={Position.Top} />
            <div className="node-header">
                <div className="node-dot" style={{ background: 'var(--danger)' }} />
                <span className="node-title">{data.label || 'Process Complete'}</span>
            </div>
            <div className="node-subtitle">Workflow ends</div>
        </div>
    );
}

export function DecisionNode({ data }) {
    return (
        <div className="workflow-node decision-node">
            <Handle type="target" position={Position.Top} />
            <div className="node-header">
                <div className="node-dot" style={{ background: 'var(--info)' }} />
                <span className="node-title">{data.label || 'Decision'}</span>
            </div>
            <div className="node-subtitle">{data.question || 'Logic decision point'}</div>
            {data.value && (
                <div className="node-meta">
                    <span>Answer: <strong style={{ color: 'var(--info)' }}>{data.value}</strong></span>
                </div>
            )}
            <Handle type="source" position={Position.Bottom} id="yes" />
            <Handle type="source" position={Position.Right} id="no" style={{ top: '50%' }} />
        </div>
    );
}

export function TrainingNode({ data }) {
    const typeIcons = { computer: '💻', business: '📊', logic: '🧠' };
    return (
        <div className="workflow-node training-node">
            <Handle type="target" position={Position.Top} />
            <div className="node-header">
                <div className="node-dot" style={{ background: 'var(--purple)' }} />
                <span className="node-title">{typeIcons[data.trainingType] || '📚'} {data.label || 'Training'}</span>
            </div>
            <div className="node-meta">
                {data.trainingType && <span>Type: <strong style={{ color: 'var(--purple)' }}>{data.trainingType} skills</strong></span>}
                {data.vendor && <span>Vendor: {data.vendor}</span>}
                {data.paidBy && <span>Paid by: {data.paidBy}</span>}
            </div>
            <Handle type="source" position={Position.Bottom} />
        </div>
    );
}

export function InterviewNode({ data }) {
    return (
        <div className="workflow-node interview-node">
            <Handle type="target" position={Position.Top} />
            <div className="node-header">
                <div className="node-dot" style={{ background: 'var(--cyan)' }} />
                <span className="node-title">🎯 {data.label || 'Client Interview'}</span>
            </div>
            <div className="node-subtitle">Evaluate candidates</div>
            <Handle type="source" position={Position.Bottom} />
        </div>
    );
}

export function OfferNode({ data }) {
    return (
        <div className="workflow-node offer-node">
            <Handle type="target" position={Position.Top} />
            <div className="node-header">
                <div className="node-dot" style={{ background: 'var(--pink)' }} />
                <span className="node-title">📋 {data.label || 'Offer & Hire'}</span>
            </div>
            <div className="node-subtitle">Send offer letters</div>
            <Handle type="source" position={Position.Bottom} />
        </div>
    );
}

export const nodeTypes = {
    startNode: StartNode,
    endNode: EndNode,
    decisionNode: DecisionNode,
    trainingNode: TrainingNode,
    interviewNode: InterviewNode,
    offerNode: OfferNode,
};
