import React, { useState, useEffect } from 'react';
// import { GoogleAuth } from '@codetrix-studio/capacitor-google-auth';
// import { GoogleAuth } from 'capacitor-google-auth'
import { useAuth } from '../context/AuthContext';
import { Link, Navigate } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { FaAlignJustify, FaAppStore, FaGoogle, FaMicrosoft } from 'react-icons/fa';

export default function LoginPage() {
    const { login, loginWithGoogle, isAuthenticated } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);


    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!email || !password) {
            setError('Email and password are required.');
            return;
        }
        try {
            setLoading(true);
            await login({ email, password });
        } catch (err) {
            setError(err?.message || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };
    // useEffect(() => {
    //     GoogleAuth.initialize({
    //         clientId: 'YOUR_WEB_CLIENT_ID_FROM_GOOGLE.apps.googleusercontent.com',
    //         scopes: ['profile', 'email'],
    //         grantOfflineAccess: true,
    //     });
    // }, []);

    // const handleGoogleSignIn = async () => {
    //     try {
    //         const result = await GoogleAuth.signIn();
    //         if (result.authentication.idToken) {
    //             await loginWithGoogle(result.authentication.idToken);
    //         }
    //     } catch (err) {
    //         setError('Google Sign-In failed. Please try again.');
    //         console.error(err);
    //     }
    // };


    return (
        <>
            {/* --- THIS IS THE TEST DIV ---
            <div className="w-full max-w-sm mb-8 p-6 bg-primary text-primary-foreground font-bold text-center rounded-lg shadow-xl">
                If this box is LIME GREEN, your styles/index.css is working correctly.
            </div> */}

            <main className="min-h-dvh flex items-center justify-center bg-muted/50 p-4">

                <div className="w-full max-w-sm space-y-8">
                    {/* Header */}
                    <div className="text-center space-y-4">
                        <div className="w-16 h-16 mx-auto rounded-2xl bg-primary text-primary-foreground flex items-center justify-center shadow-lg">
                            {/* <i className="fa-solid fa-file-lines text-2xl"></i> */}
                            <FaAlignJustify className="text-2xl" />
                        </div>
                        <h1 className="text-3xl font-bold text-foreground">Welcome Back</h1>
                        <p className="text-muted-foreground">Sign in to your AI Notes account</p>
                    </div>

                    {/* Form Card */}
                    <div className="bg-card p-8 rounded-2xl shadow-xl space-y-6">
                        <div className="text-center">
                            <h2 className="text-2xl font-semibold">Sign In</h2>
                            <p className="text-sm text-muted-foreground">Enter your credentials to access your notes</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Email Input */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <i className="fa-solid fa-at w-4 text-center"></i>
                                    Email
                                </label>
                                <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 rounded-full px-5" />
                            </div>

                            {/* Password Input */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                    <i className="fa-solid fa-lock w-4 text-center"></i>
                                    Password
                                </label>
                                <Input id="password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 rounded-full px-5" />
                            </div>

                            {/* Remember Me & Forgot Password */}
                            <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2">
                                    <input type="checkbox" id="remember" className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
                                    <label htmlFor="remember">Remember me</label>
                                </div>
                                <Link to="/forgot-password" className="font-medium text-primary hover:underline">Forgot password?</Link>
                            </div>

                            {error && <p className="text-sm text-destructive text-center">{error}</p>}

                            {/* Submit Button */}
                            <Button type="submit" className="w-full h-12 rounded-full text-base font-semibold" disabled={loading}>
                                {loading ? 'Signing In...' : (
                                    <span className="flex items-center gap-2">
                                        <i className="fa-solid fa-arrow-right-to-bracket"></i>
                                        Sign In
                                    </span>
                                )}
                            </Button>
                        </form>

                        {/* Divider */}
                        <div className="relative my-4">
                            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
                            </div>
                        </div>

                        {/* Social Logins */}
                        <div className="flex justify-center gap-4">
                            <Button variant="outline" size="icon" className="rounded-full" ><FaGoogle /></Button>  {/*onClick={handleGoogleSignIn} */}
                            <Button variant="outline" size="icon" className="rounded-full"><FaAppStore /></Button>
                            <Button variant="outline" size="icon" className="rounded-full"><FaMicrosoft /></Button>
                        </div>
                    </div>

                    {/* Footer Link */}
                    <p className="text-center text-sm text-muted-foreground">
                        Don't have an account? <Link to="/register" className="font-medium text-primary hover:underline">Create one</Link>
                    </p>
                </div>
            </main> </>
    );
}