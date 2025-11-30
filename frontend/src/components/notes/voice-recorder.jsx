import React from 'react';
import { useReactMediaRecorder } from 'react-media-recorder';
import { FaMicrophone, FaStopCircle } from 'react-icons/fa';
import { Button } from '../ui/button';
import { cn } from '../../lib/utils';
import { Capacitor } from '@capacitor/core';

// Helper function to ensure microphone permission
async function ensureAudioPermission() {
  console.log('=== Permission Check Started ===');
  console.log('Is Native Platform:', Capacitor.isNativePlatform());
  console.log('User Agent:', navigator.userAgent);
  
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    console.log('✅ Got media stream:', stream);
    console.log('Audio tracks:', stream.getAudioTracks());
    
    // Stop the stream since we just needed to check permission
    stream.getTracks().forEach(track => track.stop());
    
    return true;
  } catch (error) {
    console.error('❌ Permission error:', error);
    alert('Microphone permission error: ' + error.message);
    throw error;
  }
}

// A simple component to format the recording timer
const StatusMessages = ({ status, seconds }) => {
    if (status === 'recording') {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return (
            <div className="text-sm text-destructive font-semibold animate-pulse w-12 text-center">
                {String(minutes).padStart(2, '0')}:{String(remainingSeconds).padStart(2, '0')}
            </div>
        );
    }
    return <div className="w-12"></div>; // Reserve space when not recording
};

export const VoiceRecorder = ({ onStop }) => {
    // Check what MIME types are supported
    React.useEffect(() => {
        console.log('=== MediaRecorder Support Check ===');
        console.log('MediaRecorder available:', typeof MediaRecorder !== 'undefined');
        
        if (typeof MediaRecorder !== 'undefined') {
            // Check supported MIME types
            const types = [
                'audio/webm',
                'audio/webm;codecs=opus',
                'audio/ogg;codecs=opus',
                'audio/mp4',
                'audio/aac',
                'audio/mpeg',
            ];
            
            console.log('Supported MIME types:');
            types.forEach(type => {
                const supported = MediaRecorder.isTypeSupported(type);
                console.log(`  ${type}: ${supported}`);
            });
        } else {
            console.error('❌ MediaRecorder is not available!');
        }
    }, []);

    const supportedMimeType = [
        'audio/webm;codecs=opus', // Best for web
        'audio/mp4',              // Good fallback
        'audio/webm',             // Generic
    ].find(type => 
        typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(type)
    );

    React.useEffect(() => {
        console.log("Using MIME type for recording:", supportedMimeType || "browser default");
    }, [supportedMimeType]);
    // --- END HELPER ---

    const {
        status,
        startRecording,
        stopRecording,
        mediaBlobUrl,
        error
    } = useReactMediaRecorder({ 
        audio: true,
        // ✅ Use the best supported MIME type
        mimeType: supportedMimeType, 
        onStop: (blobUrl, blob) => {
            console.log('=== Recording Stopped ===');
            console.log('Blob URL:', blobUrl);
            console.log('Blob:', blob);
            console.log('Blob size:', blob?.size);
            console.log('Blob type:', blob?.type);
            
            if (!blob || blob.size === 0) {
                console.error('❌ Blob is empty or invalid');
                alert('Recording failed: No audio data captured');
                return;
            }
            
            if (onStop) {
                try {
                    console.log('✅ Calling onStop callback');
                    onStop(blobUrl, blob);
                } catch (err) {
                    console.error('❌ Error in onStop callback:', err);
                    alert('Error processing voice note: ' + err.message);
                }
            }
        }
    });

    // Log any errors from the media recorder
    React.useEffect(() => {
        if (error) {
            console.error('❌ MediaRecorder error:', error);
            alert('Recording error: ' + error);
        }
    }, [error]);

    // A simple timer state
    const [seconds, setSeconds] = React.useState(0);
    const intervalRef = React.useRef(null);

    // This function now handles permission checking before starting
    const handleStart = async () => {
        try {
            console.log('=== Starting Recording ===');
            
            // First, ensure we have permission to use the microphone
            await ensureAudioPermission();

            // If permission is granted, proceed to start recording
            console.log('✅ Permission granted, starting recording...');
            setSeconds(0);
            startRecording();
            
            intervalRef.current = setInterval(() => {
                setSeconds(prev => prev + 1);
            }, 1000);
            
            console.log('✅ Recording started');
        } catch (error) {
            // If the user denied permission, log the error
            console.error("❌ Failed to start recording:", error.message);
            alert('Failed to start recording: ' + error.message);
        }
    };

    const handleStop = () => {
        console.log('=== Stopping Recording ===');
        stopRecording();
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
        }
    };

    // Log status changes
    React.useEffect(() => {
        console.log('Recording status changed to:', status);
    }, [status]);

    return (
        <div className="flex items-center gap-2">
            {status === 'recording' ? (
                <Button variant="destructive" size="icon" onClick={handleStop} title="Stop Recording">
                    <FaStopCircle className="w-5 h-5" />
                </Button>
            ) : (
                <Button variant="ghost" size="icon" onClick={handleStart} title="Start Voice Note">
                    <FaMicrophone className="w-4 h-4 text-primary" />
                </Button>
            )}
            <StatusMessages status={status} seconds={seconds} />
        </div>
    );
};