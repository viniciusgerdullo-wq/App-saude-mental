import { Redirect } from 'expo-router';

import { useStore } from '@/data/store';

export default function Index() {
  const { data } = useStore();
  return <Redirect href={data.profile ? '/hoje' : '/boas-vindas'} />;
}
