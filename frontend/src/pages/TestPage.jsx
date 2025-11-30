import React from 'react';
import { useAuth } from '../context/AuthContext';

const TestPage = () => {
    const { user, isLoading } = useAuth();

    return (
        <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
            <h1>🔍 Debug Information</h1>
            
            <div style={{ marginBottom: '20px' }}>
                <h2>Authentication Status:</h2>
                <p><strong>Loading:</strong> {isLoading ? 'Yes' : 'No'}</p>
                <p><strong>User:</strong> {user ? JSON.stringify(user, null, 2) : 'Not logged in'}</p>
            </div>

            <div style={{ marginBottom: '20px' }}>
                <h2>Environment Info:</h2>
                <p><strong>User Agent:</strong> {navigator.userAgent}</p>
                <p><strong>Platform:</strong> {navigator.platform}</p>
                <p><strong>URL:</strong> {window.location.href}</p>
            </div>

            <div style={{ marginBottom: '20px' }}>
                <h2>Storage Test:</h2>
                <button onClick={() => {
                    localStorage.setItem('test', 'working');
                    alert('Test saved to localStorage');
                }}>
                    Test localStorage
                </button>
                <button onClick={() => {
                    const test = localStorage.getItem('test');
                    alert('Test value: ' + test);
                }}>
                    Read localStorage
                </button>
            </div>

            <div>
                <h2>API Test:</h2>
                <button onClick={async () => {
                    try {
                        const response = await fetch('https://ai-notes-app-bv2.onrender.com/api/v1/notes');
                        alert('API Response: ' + response.status);
                    } catch (error) {
                        alert('API Error: ' + error.message);
                    }
                }}>
                    Test API Connection
                </button>
            </div>
        </div>
    );
};

export default TestPage;

