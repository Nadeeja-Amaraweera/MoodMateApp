import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { auth } from './config';

GoogleSignin.configure({
    webClientId: '1036391264784-lqok9cutl0068dblr37voba6shubntpe.apps.googleusercontent.com'
});

export async function signInWithGoogle() {
    await GoogleSignin.hasPlayServices();
    const userInfo = await GoogleSignin.signIn();
  
  if (!userInfo.data?.idToken) {
    throw new Error('No ID token received from Google');
  }
  
  const credential = GoogleAuthProvider.credential(userInfo.data.idToken);
  const userCredential = await signInWithCredential(auth, credential);
  return userCredential.user;
}