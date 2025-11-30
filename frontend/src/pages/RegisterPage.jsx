import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { FaUser } from 'react-icons/fa';

export default function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) navigate('/dashboard', { replace: true });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!username || !email || !password) {
      setError('All fields are required.');
      return;
    }
    try {
      setLoading(true);
      await register({ username, email, fullname: username, password });
      setSuccess('Account created successfully! Redirecting to login...');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err || 'An unexpected error occurred during registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    // ✅ USES THEME VARIABLES FOR BACKGROUND
    <main className="min-h-dvh flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-primary text-primary-foreground flex items-center justify-center shadow-lg">
            {/* Using Font Awesome Icon for consistency */}
            {/* <i className="fa-solid fa-user-plus text-2xl"></i> */}
            <FaUser className="text-2xl" />
          </div>
          <div>
            {/* ✅ USES THEME VARIABLES FOR TEXT */}
            <h1 className="text-3xl font-bold text-foreground mb-1">Create Your Account</h1>
            <p className="text-muted-foreground">Join to start managing your notes with AI</p>
          </div>
        </div>

        {/* Register Form */}
        {/* ✅ The Card component already uses theme variables */}
        <Card className="shadow-xl border-0">
          {/* <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-2xl text-center text-foreground">Sign Up</CardTitle>
            <p className="text-sm text-muted-foreground text-center">
              Fill in your details to get started
            </p>
          </CardHeader> */}
          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="username" className="text-sm font-medium text-muted-foreground">Username</label>
                {/* ✅ The Input component already uses theme variables */}
                <Input id="username" placeholder="your_username" value={username} onChange={e => setUsername(e.target.value)} disabled={loading} className="h-12"/>
              </div>
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium text-muted-foreground">Email</label>
                <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} disabled={loading} className="h-12"/>
              </div>
              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-medium text-muted-foreground">Password</label>
                <Input id="password" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} disabled={loading} className="h-12"/>
              </div>

              {/* Status Messages */}
              {error && <div className="p-3 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg">{error}</div>}
              {success && <div className="p-3 text-sm text-green-600 bg-green-50 border border-green-200 rounded-lg">{success}</div>}

              {/* ✅ The Button component already uses theme variables */}
              <Button type="submit" className="w-full h-12 text-base font-semibold" disabled={loading}>
                {loading ? (
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin"/>
                    Creating Account...
                  </div>
                ) : (
                  "Create Account"
                )}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="text-center pt-4">
            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link className="text-primary hover:underline font-medium" to="/login">Sign in</Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}