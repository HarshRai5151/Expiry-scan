
'use client';

import { useEffect, useRef } from 'react';
import * as Tone from 'tone';
import type { CalculateExpiryDateOutput } from '@/ai/flows/calculate-expiry-date';
import { useToast } from '@/hooks/use-toast';

type ExpiryAlertHandlerProps = {
  result: CalculateExpiryDateOutput;
};

export default function ExpiryAlertHandler({ result }: ExpiryAlertHandlerProps) {
  const { toast } = useToast();
  const hasAlerted = useRef(false);

  useEffect(() => {
    if (!result || hasAlerted.current) {
      return;
    }

    const isExpired = result.status.toLowerCase().includes('expired');

    if (!isExpired) {
      return;
    }

    const playSound = async () => {
      try {
        await Tone.start();
        const synth = new Tone.Synth().toDestination();
        const now = Tone.now();
        synth.triggerAttackRelease('C5', '8n', now);
        synth.triggerAttackRelease('C5', '8n', now + 0.2);
        synth.triggerAttackRelease('C5', '8n', now + 0.4);
      } catch (error) {
        console.error('Could not play warning sound:', error);
      }
    };

    const blinkFlash = async () => {
      if (!('mediaDevices' in navigator && 'getUserMedia' in navigator.mediaDevices)) {
        console.warn('Flash alert: MediaDevices API not supported.');
        return;
      }
      
      let stream: MediaStream | null = null;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });

        const track = stream.getVideoTracks()[0];
        const capabilities = track.getCapabilities();
        
        if (!capabilities.torch) {
          console.warn('Flash alert: Torch not available on this device.');
          track.stop();
          return;
        }

        toast({
          title: 'Flash Alert',
          description: 'Camera access is for blinking the flash for the expiry alert.',
        });

        for (let i = 0; i < 3; i++) {
          await track.applyConstraints({ advanced: [{ torch: true }] });
          await new Promise((resolve) => setTimeout(resolve, 250));
          await track.applyConstraints({ advanced: [{ torch: false }] });
          await new Promise((resolve) => setTimeout(resolve, 250));
        }

        track.stop();
      } catch (err) {
        console.error('Error accessing camera for flash alert:', err);
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
        }
      }
    };

    playSound();
    blinkFlash();
    hasAlerted.current = true; // Ensure this runs only once per result

  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  return null; // This component does not render anything
}
