import { useCallback } from 'react';

/**
 * Custom hook for professional voice guidance using Web Speech API.
 */
export const useVoiceGuidance = () => {
  const speak = useCallback((text) => {
    if (!('speechSynthesis' in window)) return;

    // Stop previous speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9; // Slightly slower for better clarity
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    // Voices might take time to load, so we try to get them
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v =>
      v.name.includes('Google US English') ||
      v.name.includes('Female') ||
      v.lang.startsWith('en')
    );

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    window.speechSynthesis.speak(utterance);
  }, []);

  const guideField = useCallback((fieldName) => {
    const guidance = {
      'fullName': 'Enter Full Name',
      'email': 'Enter Email Address',
      'mobile': 'Enter 10 digit Mobile Number',
      'password': 'Enter Password Securely',
      'role': 'Select Your Role',
      'identifier': 'Enter Email or Mobile Number',
      'login_tab': 'Login Section',
      'signup_tab': 'Signup Section',
      'anganwadi_centre': 'Select Anganwadi Centre',
      'anganwadi_worker': 'Anganwadi Worker role selected',
      'parent': 'Parent role selected',
      'supervisor': 'Supervisor role selected'
    };

    if (guidance[fieldName]) {
      speak(guidance[fieldName]);
    }
  }, [speak]);

  return { speak, guideField, isSupported: 'speechSynthesis' in window };
};
