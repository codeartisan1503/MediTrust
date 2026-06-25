import React, { useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider 
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { UserProfile } from '../types';
import { Lock, Mail, Phone, Calendar, User, ArrowRight, ShieldAlert, Sparkles, Heart } from 'lucide-react';

interface FirebaseAuthGateProps {
  onAuthSuccess: (user: UserProfile) => void;
  title?: string;
  description?: string;
}

const getFriendlyErrorMessage = (error: any): string => {
  if (!error || !error.code) return error?.message || 'An unexpected error occurred.';
  switch (error.code) {
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please verify your credentials, or click Sign Up if you need to register a new account.';
    case 'auth/user-not-found':
      return 'No account matches this email address. Please register under the Sign Up tab.';
    case 'auth/wrong-password':
      return 'Incorrect password. Please check and try again.';
    case 'auth/email-already-in-use':
      return 'This email address is already in use by another patient. Please Sign In instead.';
    case 'auth/weak-password':
      return 'Your password is too weak. Please ensure it is at least 6 characters.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/popup-closed-by-user':
      return 'Google verification popup was closed before completion. Please try again.';
    case 'auth/network-request-failed':
      return 'A network error occurred. Please check your internet connection and try again.';
    default:
      return error.message || 'An unexpected authentication error occurred.';
  }
};

export default function FirebaseAuthGate({ 
  onAuthSuccess,
  title = "Secure Account Verification",
  description = "Sign in or register to securely book appointments and access medical records."
}: FirebaseAuthGateProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Registration fields
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regDob, setRegDob] = useState('');
  const [regBlood, setRegBlood] = useState('O+');
  const [regGender, setRegGender] = useState('Female');

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setIsLoading(true);
    setError(null);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;

      // Retrieve user profile from Firestore
      const userDocRef = doc(db, 'users', firebaseUser.uid);
      let profileDoc;
      try {
        profileDoc = await getDoc(userDocRef);
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${firebaseUser.uid}`);
      }

      let profile: UserProfile;

      if (profileDoc && profileDoc.exists()) {
        profile = profileDoc.data() as UserProfile;
      } else {
        // Create basic profile if it does not exist
        profile = {
          id: firebaseUser.uid,
          name: firebaseUser.displayName || email.split('@')[0].toUpperCase(),
          email: firebaseUser.email || email,
          phone: firebaseUser.phoneNumber || '+1 (555) 234-5678',
          dob: '1990-01-01',
          bloodGroup: 'O+',
          gender: 'Female',
          allergies: [],
          emergencyContact: {
            name: 'Family Member',
            phone: '+1 (555) 000-0000',
            relationship: 'Relative'
          }
        };
        try {
          await setDoc(userDocRef, profile);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `users/${firebaseUser.uid}`);
        }
      }

      onAuthSuccess(profile);
    } catch (err: any) {
      console.error(err);
      setError(getFriendlyErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !regName || !regPhone || !regDob) {
      setError('Please fill in all required registration fields.');
      return;
    }
    setIsLoading(true);
    setError(null);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;

      const profile: UserProfile = {
        id: firebaseUser.uid,
        name: regName,
        email: email,
        phone: regPhone,
        dob: regDob,
        bloodGroup: regBlood,
        gender: regGender,
        allergies: [],
        emergencyContact: {
          name: 'Emergency Contact',
          phone: regPhone,
          relationship: 'Relative'
        }
      };

      const userDocRef = doc(db, 'users', firebaseUser.uid);
      try {
        await setDoc(userDocRef, profile);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${firebaseUser.uid}`);
      }

      onAuthSuccess(profile);
    } catch (err: any) {
      console.error(err);
      setError(getFriendlyErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setError(null);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const firebaseUser = result.user;

      const userDocRef = doc(db, 'users', firebaseUser.uid);
      let profileDoc;
      try {
        profileDoc = await getDoc(userDocRef);
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${firebaseUser.uid}`);
      }

      let profile: UserProfile;

      if (profileDoc && profileDoc.exists()) {
        profile = profileDoc.data() as UserProfile;
      } else {
        profile = {
          id: firebaseUser.uid,
          name: firebaseUser.displayName || firebaseUser.email?.split('@')[0].toUpperCase() || 'NEW PATIENT',
          email: firebaseUser.email || '',
          phone: firebaseUser.phoneNumber || '+1 (555) 234-5678',
          dob: '1990-01-01',
          bloodGroup: 'O+',
          gender: 'Female',
          allergies: [],
          emergencyContact: {
            name: 'Family Member',
            phone: '+1 (555) 000-0000',
            relationship: 'Relative'
          }
        };
        try {
          await setDoc(userDocRef, profile);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `users/${firebaseUser.uid}`);
        }
      }

      onAuthSuccess(profile);
    } catch (err: any) {
      console.error(err);
      setError(getFriendlyErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto bg-white border border-slate-150 rounded-3xl p-8 sm:p-10 shadow-lg space-y-6" id="firebase-auth-gate">
      
      {/* Branding and Description */}
      <div className="text-center space-y-2">
        <div className="inline-flex p-3 bg-blue-50 rounded-2xl border border-blue-100 text-blue-600 mb-1">
          <Heart className="w-6 h-6 text-blue-600 fill-blue-100" />
        </div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          {isRegistering ? 'Create EHR Account' : title}
        </h2>
        <p className="text-slate-500 text-xs sm:text-sm max-w-xs mx-auto leading-relaxed">
          {isRegistering ? 'Register below to access digital charts and secure clinical booking.' : description}
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-150 rounded-xl p-3 text-xs text-red-800 flex items-start gap-2.5 animate-fadeIn" id="auth-error-banner">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <span className="font-semibold">{error}</span>
        </div>
      )}

      {/* Auth Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => { setIsRegistering(false); setError(null); }}
          className={`flex-1 pb-3 text-sm font-bold border-b-2 transition ${
            !isRegistering ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
          id="auth-tab-signin"
        >
          Sign In
        </button>
        <button
          onClick={() => { setIsRegistering(true); setError(null); }}
          className={`flex-1 pb-3 text-sm font-bold border-b-2 transition ${
            isRegistering ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
          id="auth-tab-signup"
        >
          Sign Up
        </button>
      </div>

      {!isRegistering ? (
        /* Sign In Form */
        <form onSubmit={handleSignIn} className="space-y-4" id="firebase-signin-form">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider" htmlFor="fb-login-email">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
              <input
                type="email"
                id="fb-login-email"
                placeholder="you@email.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 hover:bg-slate-50/80 border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none rounded-xl text-sm font-medium transition"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider" htmlFor="fb-login-password">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
              <input
                type="password"
                id="fb-login-password"
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 hover:bg-slate-50/80 border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none rounded-xl text-sm font-medium transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold rounded-xl text-sm transition shadow-sm cursor-pointer flex items-center justify-center gap-2"
            id="fb-signin-btn"
          >
            {isLoading ? 'Verifying...' : 'Sign In'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      ) : (
        /* Sign Up Form */
        <form onSubmit={handleRegister} className="space-y-4" id="firebase-signup-form">
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="fb-reg-name">Patient Name</label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-400" />
              <input
                type="text"
                id="fb-reg-name"
                placeholder="Jane Doe"
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:outline-none rounded-xl text-sm transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="fb-reg-email">Email</label>
              <input
                type="email"
                id="fb-reg-email"
                placeholder="jane@email.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:outline-none rounded-xl text-sm transition"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="fb-reg-password">Password</label>
              <input
                type="password"
                id="fb-reg-password"
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:outline-none rounded-xl text-sm transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="fb-reg-phone">Phone</label>
              <div className="relative">
                <Phone className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  type="tel"
                  id="fb-reg-phone"
                  placeholder="+1 (555) 123-4567"
                  required
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:outline-none rounded-xl text-sm transition"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="fb-reg-dob">DOB</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  type="date"
                  id="fb-reg-dob"
                  required
                  value={regDob}
                  onChange={(e) => setRegDob(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:outline-none rounded-xl text-sm transition"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="fb-reg-blood">Blood Group</label>
              <select
                id="fb-reg-blood"
                value={regBlood}
                onChange={(e) => setRegBlood(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:outline-none rounded-xl text-sm cursor-pointer"
              >
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
                <option value="AB+">AB+</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider" htmlFor="fb-reg-gender">Gender</label>
              <select
                id="fb-reg-gender"
                value={regGender}
                onChange={(e) => setRegGender(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:outline-none rounded-xl text-sm cursor-pointer"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Non-binary">Non-binary</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold rounded-xl text-sm transition shadow-sm cursor-pointer flex items-center justify-center gap-2"
            id="fb-register-btn"
          >
            {isLoading ? 'Registering...' : 'Create EHR Profile'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      )}

      {/* Divider */}
      <div className="flex items-center gap-3 text-slate-300">
        <div className="flex-1 h-[1px] bg-slate-200" />
        <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">or</span>
        <div className="flex-1 h-[1px] bg-slate-200" />
      </div>

      {/* Google Sign In */}
      <button
        onClick={handleGoogleSignIn}
        disabled={isLoading}
        className="w-full py-3 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl text-sm transition flex items-center justify-center gap-2.5 cursor-pointer"
        id="fb-google-btn"
      >
        <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.77c-.98.66-2.23 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
          />
        </svg>
        <span>Continue with Google</span>
      </button>

      {/* Helpful Hint */}
      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-[11px] text-slate-500 leading-normal flex items-start gap-2.5">
        <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5 animate-pulse" />
        <p>
          <strong>Clinical Dev Tip:</strong> Please ensure that both <strong>Email/Password</strong> and <strong>Google</strong> authentication methods are enabled in your project's Firebase Authentication Console.
        </p>
      </div>

    </div>
  );
}
