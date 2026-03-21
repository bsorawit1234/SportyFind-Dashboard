import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Landing from './Landing';

export default function DeepLinkRedirect() {
  const { id } = useParams();

  useEffect(() => {
    if (!id) return;

    // We detect the user's mobile OS
    const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;
    const isIOS = /iPad|iPhone|iPod/.test(userAgent) && !(window as any).MSStream;
    const isAndroid = /android/i.test(userAgent);

    // If on a mobile device, we attempt an automatic redirection.
    // The native app is responsible for verifying if the event exists.
    if (isAndroid) {
      // Android Intent URL: if the app isn't installed, it can fallback gracefully or go to the Play Store.
      window.location.replace(
        `intent://sporty-find.netlify.app/event/${id}#Intent;scheme=https;package=com.example.sportyfind;end`
      );
    } else if (isIOS) {
      // iOS Custom URL Scheme: attempts to forcibly open the app if they are viewing the page in Safari
      // We use three slashes '///' to ensure 'event' acts as the path (e.g. /event/:id) rather than the hostname!
      window.location.replace(`sportyfind:///event/${id}`);
    }
    
  }, [id]);

  // Render the Landing page visually while the auto-redirect is attempted, 
  // or as a fallback if the user is on a desktop device.
  return <Landing />;
}
