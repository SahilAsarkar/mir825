import React, { useState, useEffect } from 'react';

export default function SftpBrowserModal({ isOpen, onClose, config, initialPath, onSelectFolder }) {
  const [currentPath, setCurrentPath] = useState(initialPath || '/');
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen) {
      const path = initialPath || '/';
      setCurrentPath(path);
      fetchDirectory(path);
    }
  }, [isOpen, initialPath]);

  const fetchDirectory = async (pathToFetch) => {
    setLoading(true);
    setError(null);
    try {
      const payload = {
        path: pathToFetch,
        host: config.host,
        port: parseInt(config.port || "22", 10),
        username: config.username || config.user,
        password: config.password || config.pass,
        ssh_key: config.ssh_key || config.sshKey,
        auth_method: config.auth_method || config.auth,
        trust_unknown_key: config.trust_unknown_key !== undefined ? config.trust_unknown_key : true
      };

      const token = localStorage.getItem('onesmarter_admin_token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Token ${token}`;

      const res = await fetch('/edi835/api/sftp/browse/', {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      
      if (data.success) {
        setContents(data.contents || []);
        setCurrentPath(data.current_path || pathToFetch);
      } else {
        setError(data.error || 'Failed to list directory contents.');
      }
    } catch (err) {
      setError(err.message || 'An error occurred while connecting to SFTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleNavigate = (pathItem) => {
    if (pathItem.type === 'directory') {
      fetchDirectory(pathItem.path);
    }
  };

  const handleGoUp = () => {
    let parent = currentPath.replace(/\/$/, '').split('/').slice(0, -1).join('/');
    if (!parent) parent = '/';
    fetchDirectory(parent);
  };

  const handleSelect = () => {
    if (onSelectFolder) {
      onSelectFolder(currentPath);
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '600px', width: '100%', height: '70vh', display: 'flex', flexDirection: 'column' }}>
        <div className="modal-header" style={{ padding: '20px', borderBottom: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '18px', color: 'var(--ink)' }}>Select SFTP Folder</h2>
          <button className="btn" style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: 'var(--ink-3)' }} onClick={onClose}>&times;</button>
        </div>
        
        <div className="modal-body" style={{ padding: '20px', flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          <div style={{ marginBottom: '16px', display: 'flex', gap: '10px' }}>
            <button 
              type="button" 
              className="btn-dark" 
              style={{ padding: '8px 12px', fontSize: '13px' }} 
              onClick={handleGoUp}
              disabled={currentPath === '/'}
            >
              ↑ Up
            </button>
            <input 
              type="text" 
              value={currentPath}
              readOnly
              style={{ flex: 1, padding: '8px 12px', fontSize: '13px', border: '1px solid var(--line)', borderRadius: '3px', background: 'var(--surface)' }}
            />
          </div>

          {error && (
            <div className="status-banner bad" style={{ marginBottom: '16px', padding: '12px', fontSize: '13px' }}>
              {error}
            </div>
          )}

          <div style={{ flex: 1, border: '1px solid var(--line)', borderRadius: '4px', overflowY: 'auto', background: '#fff' }}>
            {loading ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--ink-3)', fontSize: '13px' }}>Connecting and fetching directory...</div>
            ) : contents.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--ink-3)', fontSize: '13px' }}>Directory is empty</div>
            ) : (
              <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                {contents.map((item, idx) => (
                  <li 
                    key={idx} 
                    style={{ 
                      padding: '10px 16px', 
                      borderBottom: '1px solid var(--line)',
                      cursor: item.type === 'directory' ? 'pointer' : 'default',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      background: item.type === 'directory' ? 'transparent' : 'var(--surface)',
                      opacity: item.type === 'directory' ? 1 : 0.6
                    }}
                    onClick={() => handleNavigate(item)}
                    onMouseEnter={(e) => { if(item.type==='directory') e.currentTarget.style.background = 'var(--surface)'; }}
                    onMouseLeave={(e) => { if(item.type==='directory') e.currentTarget.style.background = 'transparent'; }}
                  >
                    <span style={{ fontSize: '18px' }}>{item.type === 'directory' ? '📁' : '📄'}</span>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontWeight: item.type === 'directory' ? 600 : 400, fontSize: '13px', color: 'var(--ink)' }}>{item.name}</span>
                      <span style={{ fontSize: '11px', color: 'var(--ink-3)' }}>{item.size ? `${Math.round(item.size / 1024)} KB` : ''} {item.modified_time}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="modal-footer" style={{ padding: '16px 20px', borderTop: '1px solid var(--line)', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button type="button" className="btn" onClick={onClose} style={{ padding: '8px 16px' }}>Cancel</button>
          <button type="button" className="btn success" onClick={handleSelect} disabled={loading || !!error} style={{ padding: '8px 16px', background: 'var(--teal)', color: '#fff', border: 'none' }}>
            Select this folder
          </button>
        </div>
      </div>
    </div>
  );
}
