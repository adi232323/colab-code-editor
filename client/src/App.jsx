import React, { useState } from 'react';
import { CodeEditor } from './CodeEditor';

function App() {
  const [username, setUsername] = useState('');
  const [roomId, setRoomId] = useState('');
  const [joined, setJoined] = useState(false);

  function handleJoin(e) {
    e.preventDefault();
    if (username.trim() && roomId.trim()) {
      setJoined(true);
    }
  }

  function generateRandomRoom() {
    const randomId = Math.random().toString(36).substring(2, 9);
    setRoomId(randomId);
  }

  if (joined) {
    return (
      <div style={{ background: '#1e1e1e', color: '#fff', minHeight: '100vh' }}>
        <button 
          onClick={() => setJoined(false)}
          style={{ margin: '10px', padding: '8px 12px', background: '#e06c75', border: 'none', color: '#fff', borderRadius: '4px', cursor: 'pointer' }}
        >
          Leave Room
        </button>
        <CodeEditor roomId={roomId} username={username} />
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh', 
      background: '#181818', 
      color: '#fff',
      fontFamily: 'sans-serif'
    }}>
      <form onSubmit={handleJoin} style={{
        background: '#202020', 
        padding: '40px', 
        borderRadius: '8px', 
        boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
        width: '320px',
        display: 'flex',
        flexDirection: 'column',
        gap: '15px'
      }}>
        <h2 style={{ textAlign: 'center', margin: '0 0 10px 0', color: '#61afef' }}>Colab Code Editor</h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <label>Username</label>
          <input 
            type="text" 
            placeholder="Enter your name" 
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            style={{ padding: '10px', borderRadius: '4px', border: '1px solid #333', background: '#2d2d2d', color: '#fff' }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <label>Room ID</label>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input 
              type="text" 
              placeholder="Enter Room ID" 
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              required
              style={{ padding: '10px', borderRadius: '4px', border: '1px solid #333', background: '#2d2d2d', color: '#fff', flex: 1 }}
            />
            <button 
              type="button" 
              onClick={generateRandomRoom}
              style={{ padding: '10px', background: '#98c379', border: 'none', color: '#000', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              New
            </button>
          </div>
        </div>

        <button 
          type="submit" 
          style={{ padding: '12px', background: '#61afef', border: 'none', color: '#fff', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' }}
        >
          Join Room
        </button>
      </form>
    </div>
  );
}

export default App;
