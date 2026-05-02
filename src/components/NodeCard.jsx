import { useState } from 'react'
import './NodeCard.css'

const COLORS = ['#6c47ff', '#ff6b9d', '#06b6d4', '#22c55e', '#f59e0b', '#8b82b0']

// NOTE: position (left/top) is now handled by the PARENT div in Editor.jsx
// NodeCard only handles its own appearance and user interactions
export default function NodeCard({
  node,
  isSelected,
  isConnectSource,   // glows differently when picked in connect mode
  onMouseDown,
  onTextChange,
  onDelete,
  onColorChange,
}) {
  const [showColors, setShowColors] = useState(false)

  return (
    <div
      className={[
        'node-card',
        node.isRoot       ? 'node-root'           : '',
        isSelected        ? 'node-selected'        : '',
        isConnectSource   ? 'node-connect-source'  : '',
      ].join(' ')}
      style={{
        borderColor: node.color,
        boxShadow: isConnectSource
          ? `0 0 0 3px ${node.color}, 0 0 16px ${node.color}60`
          : isSelected
            ? `0 0 0 3px ${node.color}50`
            : undefined,
      }}
      onMouseDown={(e) => onMouseDown(e, node.id)}
    >
      {/* Action buttons — visible on hover via CSS */}
      <div className="node-actions">
        <button
          className="node-action-btn"
          title="Change color"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => { e.stopPropagation(); setShowColors(v => !v) }}
        >
          🎨
        </button>
        <button
          className="node-action-btn delete"
          title="Delete node"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => { e.stopPropagation(); onDelete(node.id) }}
        >
          ✕
        </button>
      </div>

      {/* Color picker */}
      {showColors && (
        <div className="color-picker" onMouseDown={(e) => e.stopPropagation()}>
          {COLORS.map(c => (
            <button
              key={c}
              className={`color-swatch ${node.color === c ? 'active' : ''}`}
              style={{ background: c }}
              onClick={(e) => {
                e.stopPropagation()
                onColorChange(node.id, c)
                setShowColors(false)
              }}
            />
          ))}
        </div>
      )}

      {/* Editable label */}
      <textarea
        className="node-text"
        value={node.text}
        rows={1}
        spellCheck={false}
        onChange={(e) => onTextChange(node.id, e.target.value)}
        onMouseDown={(e) => e.stopPropagation()}
      />
    </div>
  )
}