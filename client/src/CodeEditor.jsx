import React, { useEffect, useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
import io from 'socket.io-client';
import * as Y from 'yjs';

export function CodeEditor({ roomId, username }) {
  const editorRef = useRef(null);
  const socketRef = useRef(null);
  const ydocRef = useRef(new Y.Doc());
  const isApplyingUpdate = useRef(false);

  // Chat states
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const chatEndRef = useRef(null);

  // Track Monaco decorations (cursors/selections) dynamically
  const decorationsRef = useRef([]);

  useEffect(() => {
    // 1. Connect to our WebSocket server
    socketRef.current = io('http://localhost:5000', {
      query: { roomId, username }
    });

    const ytext = ydocRef.current.getText('monaco');

    // 2. Listen for real-time document text updates
    socketRef.current.on('doc-update', (update) => {
      isApplyingUpdate.current = true;
      Y.applyUpdate(ydocRef.current, new Uint8Array(update));
      if (editorRef.current) {
        const currentSelection = editorRef.current.getSelection();
        editorRef.current.setValue(ytext.toString());
        if (currentSelection) editorRef.current.setSelection(currentSelection);
      }
      isApplyingUpdate.current = false;
    });

    // 3. Listen for incoming chat messages
    socketRef.current.on('chat-message', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    // 4. Listen for real-time cursor coordinates from other clients
    socketRef.current.on('cursor-update', (cursorData) => {
      if (cursorData.username === username || !editorRef.current) return;

      const model = editorRef.current.getModel();
      if (!model) return;

      // Convert the global index character positioning back into row/column lines
      const startPos = model.getPositionAt(cursorData.start);
      const endPos = model.getPositionAt(cursorData.end);

      // Generate a distinct random color signature based on the user's name string
      const colors = ['#e06c75', '#98c379', '#d19a66', '#61afef', '#c678dd', '#56b6c2'];
      const charCodeSum = cursorData.username.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const userColor = colors[charCodeSum % colors.length];

      // Inject dynamic CSS to paint their cursor bracket custom color styles on screen
      const styleId = `cursor-style-${cursorData.username}`;
      let styleEl = document.getElementById(styleId);
      if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = styleId;
        document.head.appendChild(styleEl);
      }
      styleEl.innerHTML = `
        .remote-cursor-${cursorData.username} {
          background-color: ${userColor};
          width: 2px !important;
        }
        .remote-selection-${cursorData.username} {
          background-color: ${userColor}40; /* 40 adds a transparent alpha blend */
        }
      `;

      // Draw the cursor overlay layer decoration into Monaco instance blocks
      const newDecorations = [
        {
          range: new window.monaco.Range(startPos.lineNumber, startPos.column, endPos.lineNumber, endPos.column),
          options: {
            className: startPos.equals(endPos) ? `remote-cursor-${cursorData.username}` : `remote-selection-${cursorData.username}`,
            hoverMessage: { value: cursorData.username },
            marginClassName: `remote-cursor-margin-${cursorData.username}`
          }
        }
      ];

      decorationsRef.current = editorRef.current.deltaDecorations(decorationsRef.current, newDecorations);
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, [roomId, username]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function handleEditorChange(value) {
    if (isApplyingUpdate.current) return;
    const ytext = ydocRef.current.getText('monaco');
    ydocRef.current.transact(() => {
      ytext.delete(0, ytext.length);
      ytext.insert(0, value || '');
    });
    const update = Y.encodeStateAsUpdate(ydocRef.current);
    socketRef.current.emit('doc-update', Array.from(update));
  }

  // 5. Fire cursor movements to the server whenever a user highlights text or moves their cursor arrow keys
  function handleCursorChange(e) {
    if (!socketRef.current || !editorRef.current) return;

    const model = editorRef.current.getModel();
    const selection = e.selection;
    if (!model || !selection) return;

    // Convert row/column addresses into flat character array indices for network transmission
    const startOffset = model.getOffsetAt(selection.getStartPosition());
    const endOffset = model.getOffsetAt(selection.getEndPosition());

    socketRef.current.emit('cursor-move', {
      username,
      start: startOffset,
      end: endOffset
    });
  }

  function handleSendMessage(e) {
    e.preventDefault();
    if (!inputMessage.trim()) return;
    socketRef.current.emit('chat-message', inputMessage);
    setInputMessage('');
  }

  return (
    <div style={{ padding: '0 20px 20px 20px', color: '#fff', fontFamily: 'sans-serif' }}>
      <h2 style={{ color: '#61afef', textAlign: 'center' }}>Room: {roomId} | User: {username}</h2>
      
      <div style={{ display: 'flex', gap: '20px', height: '75vh' }}>
        <div style={{ flex: 3, border: '1px solid #333', borderRadius: '4px', overflow: 'hidden' }}>
          <Editor
            height="100%"
            defaultLanguage="javascript"
            theme="vs-dark"
            onChange={handleEditorChange}
            onMount={(editor) => { 
              editorRef.current = editor;
              // Attach our selection changing listener hooks explicitly
              editor.onDidChangeCursorSelection(handleCursorChange);
            }}
          />
        </div>

        <div style={{ flex: 1, background: '#202020', borderRadius: '4px', border: '1px solid #333', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '10px', borderBottom: '1px solid #333', fontWeight: 'bold', color: '#98c379' }}>
            Live Chat
          </div>

          <div style={{ flex: 1, padding: '10px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {messages.map((msg, index) => (
              <div key={index} style={{ background: msg.username === username ? '#2d3748' : '#2d2d2d', padding: '8px', borderRadius: '4px' }}>
                <span style={{ fontWeight: 'bold', color: '#61afef', marginRight: '5px' }}>{msg.username}:</span>
                <span>{msg.text}</span>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <form onSubmit={handleSendMessage} style={{ padding: '10px', borderTop: '1px solid #333', display: 'flex', gap: '5px' }}>
            <input
              type="text"
              placeholder="Type a message..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              style={{ flex: 1, padding: '8px', background: '#2d2d2d', color: '#fff', border: '1px solid #444', borderRadius: '4px' }}
            />
            <button type="submit" style={{ padding: '8px 12px', background: '#61afef', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
