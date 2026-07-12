import { Redirect } from 'expo-router'; import { ActivityIndicator } from 'react-native'; import { useAppStore } from '@/store/AppStore'; import { Screen } from '@/components/UI';
export default function Index(){const {ready,meds}=useAppStore();if(!ready)return <Screen><ActivityIndicator size="large"/></Screen>;return <Redirect href={meds.length?'/today':'/welcome'}/>}
