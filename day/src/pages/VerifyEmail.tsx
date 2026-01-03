import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Mail, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

const VerifyEmail: React.FC = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, resendVerificationEmail, verifyEmail } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [verified, setVerified] = useState(false);
  const [email, setEmail] = useState(() => {
    // Get email from location state if available
    return (location.state as { email?: string })?.email || '';
  });

  const token = searchParams.get('token');
  const type = searchParams.get('type');

  useEffect(() => {
    // Handle email verification from URL
    const checkVerification = async () => {
      if (token) {
        setLoading(true);
        try {
          const result = await verifyEmail(token);
          const { error } = result;

          if (error) {
            toast({
              title: 'Verification Failed',
              description: error.message || 'Invalid or expired verification link',
              variant: 'destructive',
            });
          } else {
            setVerified(true);
            toast({
              title: 'Email Verified!',
              description: 'Your email has been verified successfully. Redirecting...',
            });
            setTimeout(() => {
              navigate('/auth');
            }, 2000);
          }
        } catch (error) {
          toast({
            title: 'Error',
            description: 'An error occurred during verification',
            variant: 'destructive',
          });
        } finally {
          setLoading(false);
        }
      }
    };

    checkVerification();
  }, [token, type, navigate, toast, verifyEmail]);

  useEffect(() => {
    // If user is already verified and logged in, redirect to dashboard
    if (user && user.email_verified) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleResendEmail = async () => {
    if (!email) {
      toast({
        title: 'Email Required',
        description: 'Please enter your email address',
        variant: 'destructive',
      });
      return;
    }

    setResending(true);
    const { error } = await resendVerificationEmail(email);
    
    if (error) {
      toast({
        title: 'Failed to Resend',
        description: error.message || 'Could not resend verification email',
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Email Sent!',
        description: 'Please check your inbox for the verification link',
      });
    }
    setResending(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md animate-slide-up">
        <div className="dayflow-card text-center">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
              <Mail className="w-10 h-10 text-primary" />
            </div>
          </div>

          <h1 className="text-2xl font-display font-bold mb-2">
            Verify Your Email
          </h1>
          <p className="text-muted-foreground mb-6">
            We've sent a verification link to your email address. Please check your inbox and click the link to verify your account.
          </p>

          {loading ? (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-info/10 border border-info/20">
                <div className="flex items-center gap-2 text-info mb-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span className="font-medium">Verifying Email...</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Please wait while we verify your email address.
                </p>
              </div>
            </div>
          ) : verified ? (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-success/10 border border-success/20">
                <div className="flex items-center gap-2 text-success mb-2">
                  <CheckCircle className="w-5 h-5" />
                  <span className="font-medium">Email Verified Successfully!</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Your email has been verified. Redirecting to sign in...
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-info/10 border border-info/20">
                <p className="text-sm text-info">
                  <strong>Didn't receive the email?</strong> Check your spam folder or request a new verification email.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium mb-2 text-left">
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="dayflow-input w-full"
                  />
                </div>
                <Button
                  onClick={handleResendEmail}
                  disabled={resending || !email}
                  className="w-full dayflow-btn-primary"
                >
                  {resending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Mail className="w-4 h-4 mr-2" />
                      Resend Verification Email
                    </>
                  )}
                </Button>
              </div>

              <div className="pt-4 border-t border-border">
                <button
                  onClick={() => navigate('/auth')}
                  className="text-sm text-primary hover:underline"
                >
                  Back to Sign In
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;

