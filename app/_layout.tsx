import { Stack } from 'expo-router'; import { StatusBar } from 'expo-status-bar'; import { AppStoreProvider } from '@/store/AppStore';
export default function Root(){return <AppStoreProvider><StatusBar style="auto"/><Stack screenOptions={{headerTitle:'DoseDone',headerBackTitle:'Back'}} /></AppStoreProvider>}
