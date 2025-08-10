import React, { useState, useEffect } from 'react';

export default function App() {
  const [longUrl, setLongUrl] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  const API_BASE = process.env.REACT_APP_API_BASE || "http://localhost:5000";

  // Load history from localStorage
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('shortLinks')) || [];
    setHistory(stored);
  }, []);

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem('shortLinks', JSON.stringify(history));
  }, [history]);

  const validateUrl = (url) => {
    const pattern = new RegExp('^(https?:\\/\\/)?'+
      '((([a-z0-9](?=[a-z0-9-]{0,61}[a-z0-9])?)[a-z0-9-]{0,61}[a-z0-9]\\.)+[a-z0-9]{2,}|' +
      'localhost|\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}|\\[?[a-fA-F0-9]*:[a-fA-F0-9:]+\\])'+
      '(\\:\\d+)?(\\/[-a-zA-Z0-9@:%_+.~#?&=]*)*$', 'i');
    return !!pattern.test(url);
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setShortUrl('');
    setLoading(true);

    if (!validateUrl(longUrl)) {
      setError('Invalid URL');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/shorten`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ longUrl })
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed');
        setLoading(false);
        return;
      }
      setShortUrl(data.shortUrl);
      setHistory(prev => [{ longUrl, shortUrl: data.shortUrl }, ...prev]);
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  }

  const copyToClipboard = (url) => {
    navigator.clipboard.writeText(url);
    alert('Short URL copied to clipboard!');
  };

  const clearHistory = () => {
    setHistory([]);
  };

  const deleteOne = (index) => {
    setHistory(history.filter((_, i) => i !== index));
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#00f2fe', 
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      fontFamily: 'Poppins'
    }}>
      <div style={{
        background: 'white',
        padding: '30px 40px',
        borderRadius: '16px',
        boxShadow: '0 4px 20px rgba(147, 29, 29, 1)',
        maxWidth: '500px',
        width: '100%',
        textAlign: 'center'
      }}>
        <h1 style={{ marginBottom: 20, color: '#0d25fdff' }}>URL Shortener</h1>
        <form onSubmit={handleSubmit}>
          <input
            type="url"
            placeholder="https://example.com/very/long/url"
            value={longUrl}
            onChange={e => setLongUrl(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '12px 14px',
              fontSize: 16,
              borderRadius: 8,
              border: '1px solid #ccc',
              outline: 'none',
              marginBottom: 12
            }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '12px',
              fontSize: 16,
              background: 'linear-gradient(45deg, #0d6efd, #0056b3)',
              color: 'white',
              border: 'none',
              borderRadius: 8,
              cursor: 'pointer',
              boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
              transition: 'transform 0.2s ease, background-color 0.3s ease',
            }}
            onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
            onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
          >
            {loading ? 'Shortening...' : 'Shorten'}
          </button>
        </form>

        {error && <p style={{ color: 'crimson', marginTop: 12 }}>{error}</p>}

        {shortUrl && (
          <div style={{
            marginTop: 20,
            padding: 12,
            background: '#e6ffe6',
            borderRadius: 8,
            border: '1px solid #b3ffb3'
          }}>
            <p style={{ margin: 0 }}>Short URL:</p>
            <a href={shortUrl} target="_blank" rel="noreferrer" style={{ color: '#0d6efd' }}>
              {shortUrl}
            </a>
            <button onClick={() => copyToClipboard(shortUrl)} style={{
              marginTop: 10,
              padding: '8px 12px',
              backgroundColor: '#007BFF',
              color: 'white',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer'
            }}>
              Copy
            </button>
          </div>
        )}

        {history.length > 0 && (
          <div style={{ marginTop: 30, textAlign: 'left' }}>
            <h3>Previously Shortened Links</h3>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {history.map((item, index) => (
                <li key={index} style={{
                  background: '#f9f9f9',
                  marginBottom: 8,
                  padding: 10,
                  borderRadius: 6,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div>
                    <a href={item.shortUrl} target="_blank" rel="noreferrer" style={{ color: '#0d6efd' }}>
                      {item.shortUrl}
                    </a>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#555' }}>{item.longUrl}</p>
                  </div>
                  <div>
                    <button onClick={() => copyToClipboard(item.shortUrl)} style={{
                      padding: '5px 8px',
                      backgroundColor: '#007BFF',
                      color: 'white',
                      border: 'none',
                      borderRadius: 4,
                      cursor: 'pointer',
                      marginRight: 6
                    }}>Copy</button>
                    <button onClick={() => deleteOne(index)} style={{
                      padding: '5px 8px',
                      backgroundColor: '#dc3545',
                      color: 'white',
                      border: 'none',
                      borderRadius: 4,
                      cursor: 'pointer'
                    }}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
            <button onClick={clearHistory} style={{
              padding: '8px 12px',
              backgroundColor: '#ff9800',
              color: 'white',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
              marginTop: 10
            }}>Clear All</button>
          </div>
        )}
      </div>
    </div>
  );
}
