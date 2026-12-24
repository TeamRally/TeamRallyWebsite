import { useState, useEffect, useRef } from 'react';
import { Mail, ArrowRight, User, X, CheckCircle2, ChevronDown } from 'lucide-react';
import { states, districtAndTerritories, outsideUS } from '../lib/states';

interface WaitlistProps {
  isOpen: boolean;
  onClose: () => void;
}

const emptyForm = {
  email: '',
  firstName: '',
  lastName: '',
  state: '',
  age: '',
  hobbiesSports: '',
  betaTester: false
};

const SUBMIT_TIMEOUT_MS = 15000;

const errorMessages = {
  details: 'Please check your information and try again.',
  connection: "We couldn't reach the server. Check your internet connection and try again.",
  server: "This one's on us. Please try again in a few minutes."
};

export default function Waitlist({ isOpen, onClose }: WaitlistProps) {
  const [formData, setFormData] = useState(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorKind, setErrorKind] = useState<keyof typeof errorMessages>('server');
  const modalRef = useRef<HTMLDivElement>(null);
  const firstInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (updates: Partial<typeof formData>) => {
    if (submitStatus === 'error') setSubmitStatus('idle');
    setFormData(prev => ({ ...prev, ...updates }));
  };

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setTimeout(() => firstInputRef.current?.focus(), 100);
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Return focus to whatever opened the modal once it closes
  useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement as HTMLElement | null;
    return () => opener?.focus();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && submitStatus !== 'success' && !isSubmitting) {
        onClose();
      } else if (e.key === 'Tab') {
        // Keep keyboard focus inside the modal
        const items = Array.from(
          modalRef.current?.querySelectorAll<HTMLButtonElement | HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
            'button, input, select, textarea'
          ) ?? []
        ).filter((el) => !el.disabled && !(el instanceof HTMLInputElement && el.type === 'radio' && !el.checked));
        const first = items[0];
        const last = items[items.length - 1];
        const active = document.activeElement;

        if (!first || !modalRef.current?.contains(active)) {
          e.preventDefault();
          first?.focus();
        } else if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, submitStatus, isSubmitting]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');

    // The form can't be closed while sending, so that the result is always seen. The timeout
    // keeps a stalled connection from holding it open.
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), SUBMIT_TIMEOUT_MS);
    let failure: keyof typeof errorMessages = 'connection';

    try {
      const response = await fetch('https://formspree.io/f/mdkqvwnd', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          state: formData.state,
          age: formData.age,
          hobbiesSports: formData.hobbiesSports.trim(),
          betaTester: formData.betaTester ? 'Yes' : 'No',
          formType: 'Waitlist'
        }),
      });

      if (!response.ok) {
        failure = response.status === 400 || response.status === 422 ? 'details' : 'server';
        throw new Error(`Form submission failed (${response.status})`);
      }

      setSubmitStatus('success');

      // Reset only once the modal closes: the success message uses the first name.
      setTimeout(() => {
        onClose();
        setSubmitStatus('idle');
        setFormData(emptyForm);
      }, 2500);
    } catch (error) {
      console.error('Error submitting form:', error);
      setErrorKind(failure);
      setSubmitStatus('error');
    } finally {
      clearTimeout(timeout);
      setIsSubmitting(false);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && submitStatus !== 'success' && !isSubmitting) {
      onClose();
    }
  };

  if (!isOpen) return null;

  if (submitStatus === 'success') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200" />
        <div className="relative bg-white rounded-3xl p-12 max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-300">
          <div className="text-center" role="alert">
            <div className="mx-auto w-20 h-20 bg-gradient-to-br from-[#C2274B] to-[#DC2626] rounded-full flex items-center justify-center mb-6 animate-in zoom-in duration-500">
              <CheckCircle2 size={40} className="text-white" />
            </div>
            <h3 className="text-3xl font-bold text-gray-900 mb-4">You're on the list!</h3>
            <p className="text-lg text-gray-600 mb-2">
              Thanks for joining the waitlist, {formData.firstName.trim() || 'friend'}!
            </p>
            <p className="text-gray-500">
              We'll notify you as soon as TeamRally launches in your area.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={handleBackdropClick}
    >
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleBackdropClick}
      />

      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="waitlist-title"
        className="relative bg-gradient-to-br from-[#C2274B] via-[#DC2626] to-red-600 rounded-3xl p-8 md:p-12 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in slide-in-from-bottom-4 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          disabled={isSubmitting}
          className="absolute top-6 right-6 text-white/70 hover:text-white hover:bg-white/10 rounded-full p-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="Close"
        >
          <X size={24} />
        </button>

        <div className="text-center mb-8 pt-8 md:pt-0">
          <h2 id="waitlist-title" className="text-4xl md:text-5xl font-bold text-white mb-4">
            Join the Waitlist
          </h2>
          <p className="text-lg text-white/90">
            Be the first to know when TeamRally launches in your area. Get early access and exclusive updates.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="max-w-2xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="relative group">
              <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 transition-colors group-focus-within:text-[#C2274B]" size={20} />
              <input
                ref={firstInputRef}
                type="text"
                required
                pattern=".*\S.*"
                title="Enter your first name"
                aria-label="First Name"
                value={formData.firstName}
                onChange={(e) => handleChange({ firstName: e.target.value })}
                placeholder="First Name"
                className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-transparent focus:border-white focus:ring-2 focus:ring-white/50 transition-all outline-none text-gray-900 placeholder:text-gray-400"
              />
            </div>

            <div className="relative group">
              <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 transition-colors group-focus-within:text-[#C2274B]" size={20} />
              <input
                type="text"
                required
                pattern=".*\S.*"
                title="Enter your last name"
                aria-label="Last Name"
                value={formData.lastName}
                onChange={(e) => handleChange({ lastName: e.target.value })}
                placeholder="Last Name"
                className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-transparent focus:border-white focus:ring-2 focus:ring-white/50 transition-all outline-none text-gray-900 placeholder:text-gray-400"
              />
            </div>
          </div>

          <div className="mb-4 relative group">
            <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 transition-colors group-focus-within:text-[#C2274B]" size={20} />
            <input
              type="email"
              required
              aria-label="Email address"
              value={formData.email}
              onChange={(e) => handleChange({ email: e.target.value })}
              placeholder="Email"
              className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-transparent focus:border-white focus:ring-2 focus:ring-white/50 transition-all outline-none text-gray-900 placeholder:text-gray-400"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="relative">
              <select
                required
                aria-label="State of residence"
                autoComplete="address-level1"
                value={formData.state}
                onChange={(e) => handleChange({ state: e.target.value })}
                className={`w-full pl-4 pr-12 py-4 rounded-xl border-2 border-transparent focus:border-white focus:ring-2 focus:ring-white/50 transition-all outline-none appearance-none bg-white ${formData.state ? 'text-gray-900' : 'text-gray-400'}`}
              >
                <option value="" disabled>State of Residence</option>
                <optgroup label="States" className="text-gray-900">
                  {states.map((name) => <option key={name}>{name}</option>)}
                </optgroup>
                <optgroup label="DC and territories" className="text-gray-900">
                  {districtAndTerritories.map((name) => <option key={name}>{name}</option>)}
                </optgroup>
                <optgroup label="Other" className="text-gray-900">
                  <option>{outsideUS}</option>
                </optgroup>
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={20} aria-hidden="true" />
            </div>

            <input
              type="number"
              required
              min="1"
              max="120"
              aria-label="Age"
              value={formData.age}
              onChange={(e) => handleChange({ age: e.target.value })}
              placeholder="Age"
              className="w-full px-4 py-4 rounded-xl border-2 border-transparent focus:border-white focus:ring-2 focus:ring-white/50 transition-all outline-none text-gray-900 placeholder:text-gray-400"
            />
          </div>

          <div className="mb-6">
            <textarea
              required
              aria-label="Hobbies and sports"
              value={formData.hobbiesSports}
              onChange={(e) => handleChange({ hobbiesSports: e.target.value })}
              placeholder="What hobbies and sports are you most passionate about? No interest is too small—list them all so we can help you connect with the right players and games!"
              rows={4}
              className="w-full px-4 py-4 rounded-xl border-2 border-transparent focus:border-white focus:ring-2 focus:ring-white/50 transition-all outline-none text-gray-900 resize-none placeholder:text-gray-400"
            />
          </div>

          <fieldset className="mb-8">
            <legend className="text-white font-semibold mb-4 text-lg">Would you like to beta test TeamRally?</legend>
            <div className="flex gap-4">
              <label className="flex-1 cursor-pointer">
                <input
                  type="radio"
                  name="betaTester"
                  id="betaTesterYes"
                  checked={formData.betaTester === true}
                  onChange={() => handleChange({ betaTester: true })}
                  className="peer sr-only"
                />
                <div className="px-6 py-3 bg-white/10 border-2 border-white/30 rounded-xl text-center text-white font-medium transition-all peer-checked:bg-white peer-checked:text-[#C2274B] peer-checked:border-white peer-focus-visible:ring-4 peer-focus-visible:ring-white/60 hover:bg-white/20">
                  Yes, I'm interested!
                </div>
              </label>
              <label className="flex-1 cursor-pointer">
                <input
                  type="radio"
                  name="betaTester"
                  id="betaTesterNo"
                  checked={formData.betaTester === false}
                  onChange={() => handleChange({ betaTester: false })}
                  className="peer sr-only"
                />
                <div className="px-6 py-3 bg-white/10 border-2 border-white/30 rounded-xl text-center text-white font-medium transition-all peer-checked:bg-white peer-checked:text-[#C2274B] peer-checked:border-white peer-focus-visible:ring-4 peer-focus-visible:ring-white/60 hover:bg-white/20">
                  No, thanks
                </div>
              </label>
            </div>
          </fieldset>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full px-8 py-5 bg-white text-[#C2274B] rounded-xl hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 font-bold text-lg flex items-center justify-center group disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-[#C2274B]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Joining...
              </>
            ) : (
              <>
                Join the Waitlist
                <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" size={22} />
              </>
            )}
          </button>

          {submitStatus === 'error' && (
            <div role="alert" className="mt-4 p-4 bg-red-500/30 backdrop-blur-sm border-2 border-red-200/50 rounded-xl text-white animate-in slide-in-from-top-2 duration-300">
              <p className="font-semibold">Something went wrong</p>
              <p className="text-sm text-white/90 mt-1">{errorMessages[errorKind]}</p>
            </div>
          )}
        </form>

        <p className="text-sm text-white/80 mt-6 text-center">
          No spam, ever. We respect your privacy.
        </p>
      </div>
    </div>
  );
}
