import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Eye, EyeOff, Mail, Lock, User, Building2 } from 'lucide-react';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const signupSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  firstName: z.string().trim().min(1, 'First name is required').max(50, 'First name too long'),
  lastName: z.string().trim().min(1, 'Last name is required').max(50, 'Last name too long'),
});

const Auth: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { signIn, signUp, user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const validateForm = () => {
    try {
      if (isLogin) {
        loginSchema.parse({ email: formData.email, password: formData.password });
      } else {
        signupSchema.parse(formData);
      }
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            newErrors[err.path[0] as string] = err.message;
          }
        });
        setErrors(newErrors);
      }
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await signIn(formData.email, formData.password);
        if (error) {
          toast({
            title: 'Login Failed',
            description: error.message === 'Invalid login credentials' 
              ? 'Invalid email or password. Please try again.'
              : error.message,
            variant: 'destructive',
          });
        } else {
          toast({
            title: 'Welcome back!',
            description: 'You have successfully logged in.',
          });
          navigate('/dashboard');
        }
      } else {
        // Signup is restricted to employees only
        const { error } = await signUp(formData.email, formData.password, {
          first_name: formData.firstName,
          last_name: formData.lastName,
          role: 'employee',
        });
        if (error) {
          if (error.message.includes('already registered')) {
            toast({
              title: 'Account Exists',
              description: 'This email is already registered. Please sign in instead.',
              variant: 'destructive',
            });
          } else {
            toast({
              title: 'Sign Up Failed',
              description: error.message,
              variant: 'destructive',
            });
          }
        } else {
          toast({
            title: 'Account Created!',
            description: 'Please check your email to verify your account before signing in.',
          });
          // Redirect to verification page
          navigate('/auth/verify-email', { 
            state: { email: formData.email } 
          });
        }
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'An unexpected error occurred. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left Panel - Branding */}
      <div
        className="hidden lg:flex lg:w-1/2 xl:w-3/5 items-center justify-center p-12 bg-primary"
      >
        <div className="max-w-lg text-center animate-fade-in">
          <div className="w-20 h-20 border-4 border-primary-foreground bg-primary-foreground/10 flex items-center justify-center mx-auto mb-8" style={{ boxShadow: 'var(--shadow-hard-lg)' }}>
            <Building2 className="w-10 h-10 text-primary-foreground" />
          </div>
          <h1 className="text-4xl xl:text-5xl font-display font-bold text-primary-foreground mb-6">
            Welcome to HR Management System
          </h1>
          <p className="text-lg text-primary-foreground/80 mb-8 font-mono">
            Professional Human Resource Management System. Streamline employee management, 
            attendance tracking, leave approvals, and payroll — all in one place.
          </p>
          <div className="grid grid-cols-3 gap-6">
            <div className="p-4 border-4 border-primary-foreground bg-primary-foreground/10" style={{ boxShadow: 'var(--shadow-hard-md)' }}>
              <p className="text-3xl font-bold text-primary-foreground font-mono">500+</p>
              <p className="text-sm text-primary-foreground/70 font-mono">Companies</p>
            </div>
            <div className="p-4 border-4 border-primary-foreground bg-primary-foreground/10" style={{ boxShadow: 'var(--shadow-hard-md)' }}>
              <p className="text-3xl font-bold text-primary-foreground font-mono">50K+</p>
              <p className="text-sm text-primary-foreground/70 font-mono">Employees</p>
            </div>
            <div className="p-4 border-4 border-primary-foreground bg-primary-foreground/10" style={{ boxShadow: 'var(--shadow-hard-md)' }}>
              <p className="text-3xl font-bold text-primary-foreground font-mono">99.9%</p>
              <p className="text-sm text-primary-foreground/70 font-mono">Uptime</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="w-full lg:w-1/2 xl:w-2/5 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md animate-slide-up animate-fade-in">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="w-14 h-14 border-4 border-border bg-primary flex items-center justify-center mx-auto mb-4" style={{ boxShadow: 'var(--shadow-hard-md)' }}>
              <Building2 className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-display font-bold text-foreground">HR Management System</h1>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-2xl font-display font-bold text-foreground">
              {isLogin ? 'Sign in to your account' : 'Create your account'}
            </h2>
            <p className="text-muted-foreground mt-2 font-mono">
              {isLogin
                ? 'Enter your credentials to access your dashboard'
                : 'Fill in your details to get started'}
            </p>
            
            {/* Test Admin Credentials - Only show on login */}
            {isLogin && (
              <div className="dayflow-card mt-6 animate-bounce-in">
                <p className="text-sm font-bold text-foreground mb-2 flex items-center gap-2 font-mono uppercase tracking-wider">
                  <span className="text-lg">🧪</span>
                  Test Admin Account
                </p>
                <div className="text-left space-y-2 text-xs">
                  <p className="flex items-center gap-2 font-mono">
                    <span className="font-bold">Email:</span> 
                    <code className="px-2 py-1 border-2 border-border bg-muted text-primary font-mono">admin@gmail.com</code>
                  </p>
                  <p className="flex items-center gap-2 font-mono">
                    <span className="font-bold">Password:</span> 
                    <code className="px-2 py-1 border-2 border-border bg-muted text-primary font-mono">password</code>
                  </p>
                </div>
                <p className="text-xs text-muted-foreground mt-3 font-mono italic">
                  Note: Only admins can create other admins and HR officers
                </p>
              </div>
            )}
            
            {!isLogin && (
              <div className="dayflow-card mt-4 animate-slide-down">
                <p className="text-xs text-info flex items-center gap-2 font-mono">
                  <span>ℹ️</span>
                  <span>New accounts are created as employees. Only admins can assign admin or HR roles.</span>
                </p>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            {!isLogin && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      id="firstName"
                      type="text"
                      placeholder="John"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      className="pl-10 dayflow-input"
                    />
                  </div>
                  {errors.firstName && (
                    <p className="text-sm text-destructive">{errors.firstName}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    type="text"
                    placeholder="Doe"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="dayflow-input"
                  />
                  {errors.lastName && (
                    <p className="text-sm text-destructive">{errors.lastName}</p>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@company.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="pl-10 dayflow-input"
                />
              </div>
              {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="pl-10 pr-10 dayflow-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
            </div>


            <Button type="submit" className="w-full dayflow-btn-primary h-12 animate-scale-in" style={{ animationDelay: '0.3s' }} disabled={loading}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  {isLogin ? 'Signing in...' : 'Creating account...'}
                </span>
              ) : isLogin ? (
                'Sign In'
              ) : (
                'Create Account'
              )}
            </Button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-muted-foreground font-mono">
              {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setErrors({});
                }}
                className="text-primary font-bold hover:underline uppercase tracking-wider"
              >
                {isLogin ? 'Sign up' : 'Sign in'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
